// @vitest-environment node
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import http from "node:http";

/**
 * The Supabase driver talks plain PostgREST/Storage over HTTP, so a tiny mock
 * server is enough to prove the request shapes (tables, filters, upserts,
 * bucket path) without a network connection or a real project.
 */

const tables = new Map();
const storage = new Map();
let server;
let port;
let persistence;

const tableOf = (name) => {
  if (!tables.has(name)) tables.set(name, new Map());
  return tables.get(name);
};

const keyFor = (table) => (table === "maryma_orders" ? "number" : "slug");

beforeAll(async () => {
  server = http.createServer(async (req, res) => {
    const url = new URL(req.url, "http://localhost");
    const query = decodeURIComponent(url.search.slice(1));
    const chunks = [];
    for await (const chunk of req) chunks.push(chunk);
    const raw = Buffer.concat(chunks);

    if (url.pathname.startsWith("/storage/v1/object/")) {
      const object = url.pathname.replace("/storage/v1/object/", "");
      storage.set(object, { bytes: raw.length, type: req.headers["content-type"] });
      res.writeHead(200, { "Content-Type": "application/json" });
      return res.end(JSON.stringify({ Key: object }));
    }

    const body = raw.length ? JSON.parse(raw.toString()) : null;
    const table = url.pathname.replace("/rest/v1/", "");
    const rows = tableOf(table);
    const key = keyFor(table);

    if (req.method === "GET") {
      const list = [...rows.values()];
      if (table === "maryma_settings") return res.end(JSON.stringify(list.slice(0, 1)));
      if (query.includes("order=position")) list.sort((a, b) => a.position - b.position);
      if (query.includes("created_at.desc"))
        list.sort((a, b) => String(b.created_at).localeCompare(String(a.created_at)));
      return res.end(JSON.stringify(list));
    }

    if (req.method === "POST") {
      for (const row of Array.isArray(body) ? body : [body]) {
        rows.set(table === "maryma_settings" ? "1" : row[key], row);
      }
      res.writeHead(201, { "Content-Type": "application/json" });
      return res.end("{}");
    }

    if (req.method === "DELETE") {
      const inList = /^(?:\w+)=not\.in\.\(([^)]*)\)$/.exec(query);
      if (inList) {
        const keep = inList[1].split(",").map((v) => v.trim());
        for (const id of [...rows.keys()]) if (!keep.includes(id)) rows.delete(id);
      } else if (query === `${key}=not.is.null`) {
        rows.clear();
      }
      res.writeHead(204);
      return res.end();
    }

    res.writeHead(405);
    res.end();
  });

  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  port = server.address().port;

  process.env.SUPABASE_URL = `http://127.0.0.1:${port}`;
  process.env.SUPABASE_SERVICE_ROLE_KEY = "test-service-key";
  process.env.SUPABASE_BUCKET = "maryma";
  persistence = await import("@/lib/persistence");
});

afterAll(async () => {
  await new Promise((resolve) => server.close(resolve));
  delete process.env.SUPABASE_URL;
  delete process.env.SUPABASE_SERVICE_ROLE_KEY;
});

const seed = () => ({
  settings: { shippingFee: 60, freeShipping: 1500, coupons: [], announce: [] },
  products: [
    { slug: "a-bag", name: "شنطة أ", brand: "b1", category: "women", price: 1000, stock: 2, active: true },
    { slug: "b-bag", name: "شنطة ب", brand: "b1", category: "women", price: 2000, stock: 1, active: true },
  ],
  brands: [{ slug: "b1", name: "متجر", city: "القاهرة", since: 2019 }],
  categories: [{ slug: "women", name: "شنط نسائية" }],
  orders: [],
});

describe("supabase driver", () => {
  it("switches backend when the env vars are set", () => {
    expect(persistence.backend).toBe("supabase");
  });

  it("reports an empty project so the caller seeds it", async () => {
    expect(await persistence.loadDb()).toBeNull();
  });

  it("round-trips every collection", async () => {
    await persistence.saveDb(seed());
    const loaded = await persistence.loadDb();
    expect(loaded.products.map((p) => p.slug)).toEqual(["a-bag", "b-bag"]);
    expect(loaded.brands[0].name).toBe("متجر");
    expect(loaded.categories[0].slug).toBe("women");
    expect(loaded.settings.shippingFee).toBe(60);
    expect(loaded.orders).toEqual([]);
  });

  it("writes only the sections it is asked for", async () => {
    const db = await persistence.loadDb();
    const order = {
      number: "MRY-111111",
      date: new Date().toISOString(),
      customer: { name: "سارة", phone: "01012345678" },
      items: [{ slug: "a-bag", qty: 1, price: 1000 }],
      total: 1000,
      status: "قيد التجهيز",
    };
    await persistence.saveDb({ ...db, orders: [order] }, ["orders"]);

    const after = await persistence.loadDb();
    expect(after.orders[0].number).toBe("MRY-111111");
    expect(tableOf("maryma_products").size).toBe(2);
  });

  it("deletes the rows that disappeared", async () => {
    const db = await persistence.loadDb();
    await persistence.saveDb(
      { ...db, products: db.products.filter((p) => p.slug !== "a-bag") },
      ["products"]
    );
    expect((await persistence.loadDb()).products.map((p) => p.slug)).toEqual(["b-bag"]);
  });

  it("uploads images to the public bucket", async () => {
    const buffer = Buffer.from([0x89, 0x50, 0x4e, 0x47]);
    const result = await persistence.saveImage({ name: "bag.png", ext: "png", buffer });
    expect(result.path).toBe(
      `http://127.0.0.1:${port}/storage/v1/object/public/maryma/bag.png`
    );
    expect(result.backend).toBe("supabase");
    expect(storage.get("maryma/bag.png")).toEqual({ bytes: 4, type: "image/png" });
  });
});
