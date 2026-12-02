import { promises as fs } from "node:fs";
import path from "node:path";

/**
 * Where the store keeps its data.
 *
 * - **Supabase** (production): set `SUPABASE_URL` + `SUPABASE_SERVICE_ROLE_KEY`
 *   and every collection lives in its own Postgres table (`maryma_products`,
 *   `maryma_brands`, `maryma_categories`, `maryma_orders`, `maryma_settings`),
 *   while product images go to the public Storage bucket `maryma`.
 * - **JSON file** (local dev / tests / fallback): `data/db.json` seeded from
 *   `lib/data.js`, images under `public/uploads`.
 *
 * The rest of the app only talks to `loadDb()` / `saveDb()` / `saveImage()`,
 * so the domain code in `lib/store.js` never cares which backend is active.
 */

const SUPABASE_URL = String(process.env.SUPABASE_URL || "").replace(/\/+$/, "");
const SERVICE_KEY = String(process.env.SUPABASE_SERVICE_ROLE_KEY || "");

export const supabase = Boolean(SUPABASE_URL && SERVICE_KEY);
export const backend = supabase ? "supabase" : "file";
export const BUCKET = process.env.SUPABASE_BUCKET || "maryma";

export const DB_PATH =
  process.env.MARYMA_DB_PATH || path.join(process.cwd(), "data", "db.json");

const TABLES = {
  products: "maryma_products",
  brands: "maryma_brands",
  categories: "maryma_categories",
  orders: "maryma_orders",
  settings: "maryma_settings",
};

export const SECTIONS = Object.keys(TABLES);

/* ------------------------------------------------------------- json file */

async function readFileDb() {
  try {
    const raw = await fs.readFile(DB_PATH, "utf8");
    return JSON.parse(raw);
  } catch (error) {
    if (error.code === "ENOENT") return null;
    if (error instanceof SyntaxError) return null; // corrupt file → reseed
    throw error;
  }
}

async function writeFileDb(db) {
  try {
    await fs.mkdir(path.dirname(DB_PATH), { recursive: true });
    const tmp = `${DB_PATH}.${process.pid}.tmp`;
    await fs.writeFile(tmp, JSON.stringify(db, null, 2), "utf8");
    await fs.rename(tmp, DB_PATH);
    return { writable: true };
  } catch {
    // read-only filesystem (serverless): keep the copy in memory only
    return { writable: false };
  }
}

/* --------------------------------------------------------------- supabase */

const restUrl = (table) => `${SUPABASE_URL}/rest/v1/${table}`;

async function rest(pathOrUrl, { method = "GET", body, prefer, headers = {} } = {}) {
  const url = pathOrUrl.startsWith("http") ? pathOrUrl : restUrl(pathOrUrl);
  const response = await fetch(url, {
    method,
    cache: "no-store",
    headers: {
      apikey: SERVICE_KEY,
      Authorization: `Bearer ${SERVICE_KEY}`,
      "Content-Type": "application/json",
      ...(prefer ? { Prefer: prefer } : {}),
      ...headers,
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  });

  if (!response.ok) {
    const detail = await response.text().catch(() => "");
    throw new Error(`supabase ${method} ${pathOrUrl} → ${response.status} ${detail}`);
  }
  if (response.status === 204) return null;
  const text = await response.text();
  return text ? JSON.parse(text) : null;
}

const productRow = (product, position) => ({
  slug: product.slug,
  name: product.name,
  name_en: product.nameEn || null,
  brand_slug: product.brand || null,
  category_slug: product.category || null,
  price: Number(product.price) || 0,
  old_price: product.oldPrice ?? null,
  stock: Number(product.stock) || 0,
  active: product.active !== false,
  position,
  data: product,
});

const brandRow = (brand, position) => ({
  slug: brand.slug,
  name: brand.name,
  name_en: brand.nameEn || null,
  city: brand.city || null,
  founded: Number(brand.since) || null,
  position,
  data: brand,
});

const categoryRow = (category, position) => ({
  slug: category.slug,
  name: category.name,
  name_en: category.nameEn || null,
  position,
  data: category,
});

const orderRow = (order) => ({
  number: order.number,
  customer_name: order.customer?.name || null,
  customer_phone: order.customer?.phone || null,
  city: order.customer?.city || null,
  total: Number(order.total) || 0,
  status: order.status || "قيد التجهيز",
  created_at: order.date || new Date().toISOString(),
  data: order,
});

async function readSupabaseDb() {
  const [products, brands, categories, orders, settings] = await Promise.all([
    rest(`${TABLES.products}?select=*&order=position.asc`),
    rest(`${TABLES.brands}?select=*&order=position.asc`),
    rest(`${TABLES.categories}?select=*&order=position.asc`),
    rest(`${TABLES.orders}?select=*&order=created_at.desc`),
    rest(`${TABLES.settings}?select=*&id=eq.1`),
  ]);

  const empty =
    !products.length && !brands.length && !categories.length && !settings.length;
  if (empty) return null; // fresh project → the caller seeds it

  return {
    products: products.map((row) => row.data || {}),
    brands: brands.map((row) => row.data || {}),
    categories: categories.map((row) => row.data || {}),
    orders: orders.map((row) => row.data || {}),
    settings: settings[0]?.data || {},
  };
}

/** upsert every row of a collection, then drop the ones that are gone */
async function replaceRows(table, key, rows) {
  const keep = rows.map((row) => row[key]).filter(Boolean);

  if (rows.length) {
    await rest(`${table}?on_conflict=${key}`, {
      method: "POST",
      body: rows,
      prefer: "resolution=merge-duplicates,return=minimal",
    });
  }

  const filter = keep.length
    ? `${key}=not.in.(${keep.map(encodeURIComponent).join(",")})`
    : `${key}=not.is.null`;
  await rest(`${table}?${filter}`, { method: "DELETE", prefer: "return=minimal" });
}

async function writeSupabaseSections(db, sections) {
  const jobs = [];

  if (sections.includes("products")) {
    jobs.push(replaceRows(TABLES.products, "slug", db.products.map(productRow)));
  }
  if (sections.includes("brands")) {
    jobs.push(replaceRows(TABLES.brands, "slug", db.brands.map(brandRow)));
  }
  if (sections.includes("categories")) {
    jobs.push(
      replaceRows(TABLES.categories, "slug", db.categories.map(categoryRow))
    );
  }
  if (sections.includes("orders")) {
    jobs.push(replaceRows(TABLES.orders, "number", db.orders.map((order) => orderRow(order))));
  }
  if (sections.includes("settings")) {
    jobs.push(
      rest(`${TABLES.settings}?on_conflict=id`, {
        method: "POST",
        body: [{ id: 1, data: db.settings }],
        prefer: "resolution=merge-duplicates,return=minimal",
      })
    );
  }

  await Promise.all(jobs);
  return { writable: true };
}

/* ------------------------------------------------------------ public API */

export async function loadDb() {
  return supabase ? readSupabaseDb() : readFileDb();
}

/**
 * Persist the whole db. `sections` limits what is written to Supabase so an
 * order arriving never rewrites the catalog and vice versa.
 */
export async function saveDb(db, sections = SECTIONS) {
  if (supabase) return writeSupabaseSections(db, sections);
  return writeFileDb(db);
}

/* ---------------------------------------------------------------- images */

const MIME = {
  png: "image/png",
  jpg: "image/jpeg",
  webp: "image/webp",
  gif: "image/gif",
  avif: "image/avif",
};

/** store an uploaded image, returns the URL/path to save on the product */
export async function saveImage({ name, ext, buffer }) {
  if (supabase) {
    const objectPath = `${BUCKET}/${name}`;
    const response = await fetch(
      `${SUPABASE_URL}/storage/v1/object/${objectPath}`,
      {
        method: "POST",
        cache: "no-store",
        headers: {
          apikey: SERVICE_KEY,
          Authorization: `Bearer ${SERVICE_KEY}`,
          "Content-Type": MIME[ext] || "application/octet-stream",
          "Cache-Control": "31536000",
          "x-upsert": "true",
        },
        body: buffer,
      }
    );
    if (!response.ok) {
      const detail = await response.text().catch(() => "");
      throw new Error(`supabase storage → ${response.status} ${detail}`);
    }
    return {
      path: `${SUPABASE_URL}/storage/v1/object/public/${objectPath}`,
      size: buffer.length,
      backend: "supabase",
    };
  }

  const dir = path.join(process.cwd(), "public", "uploads");
  try {
    await fs.mkdir(dir, { recursive: true });
    await fs.writeFile(path.join(dir, name), buffer);
  } catch {
    const error = new Error("read-only filesystem");
    error.code = "EROFS";
    throw error;
  }
  return { path: `/uploads/${name}`, size: buffer.length, backend: "file" };
}
