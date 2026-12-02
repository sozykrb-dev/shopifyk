// @vitest-environment node
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { existsSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import os from "node:os";
import path from "node:path";

const dir = mkdtempSync(path.join(os.tmpdir(), "maryma-db-"));
process.env.MARYMA_DB_PATH = path.join(dir, "db.json");

// imported after the env var so DB_PATH points at the temp folder
const store = await import("@/lib/store");
const { PRODUCTS, BRANDS, CATEGORIES } = await import("@/lib/data");

const baseProduct = {
  name: "Test Tote Bag",
  brand: "atelier-nour",
  category: "women",
  price: 1500,
  oldPrice: 1900,
  stock: 4,
  image: "/images/p-burgundy.jpg",
  colors: [{ name: "بيج", hex: "#d9c3a9" }],
  details: ["جلد طبيعي"],
  desc: "منتج تجربة",
};

afterAll(() => {
  rmSync(dir, { recursive: true, force: true });
});

describe("db bootstrap", () => {
  it("creates the json file from the static seed", async () => {
    const db = await store.getDb();
    expect(existsSync(store.DB_PATH)).toBe(true);
    expect(db.products).toHaveLength(PRODUCTS.length);
    expect(db.brands).toHaveLength(BRANDS.length);
    expect(db.categories).toHaveLength(CATEGORIES.length);
    expect(db.orders).toEqual([]);

    const onDisk = JSON.parse(readFileSync(store.DB_PATH, "utf8"));
    expect(onDisk.products[0].slug).toBe(PRODUCTS[0].slug);
    expect(onDisk.settings.freeShipping).toBe(1500);
  });

  it("exposes the catalog with settings and static config", async () => {
    const catalog = await store.getCatalog();
    expect(catalog.settings.shippingFee).toBe(60);
    expect(catalog.stores.length).toBeGreaterThan(0);
    expect(catalog.governorates.length).toBeGreaterThan(20);
  });
});

describe("products", () => {
  it("creates a product with a latin slug and persists it", async () => {
    const product = await store.saveProduct(baseProduct);
    expect(product.slug).toBe("test-tote-bag");
    expect(product.price).toBe(1500);
    expect(product.active).toBe(true);

    const reloaded = await store.findProduct("test-tote-bag");
    expect(reloaded.name).toBe("Test Tote Bag");
    const onDisk = JSON.parse(readFileSync(store.DB_PATH, "utf8"));
    expect(onDisk.products.some((p) => p.slug === "test-tote-bag")).toBe(true);
  });

  it("transliterates arabic names into a readable slug", async () => {
    const product = await store.saveProduct({
      ...baseProduct,
      name: "شنطة تجربة",
    });
    expect(product.slug).toMatch(/^[a-z0-9-]+$/);
    expect(product.slug).toBe("shnta-tgrba");
  });

  it("never duplicates a slug", async () => {
    const a = await store.saveProduct({ ...baseProduct, name: "Same Name" });
    const b = await store.saveProduct({ ...baseProduct, name: "Same Name" });
    expect(a.slug).toBe("same-name");
    expect(b.slug).toBe("same-name-2");
  });

  it("updates an existing product without changing its identity", async () => {
    const updated = await store.saveProduct(
      { ...baseProduct, name: "Test Tote Bag", price: 1200 },
      "test-tote-bag"
    );
    expect(updated.slug).toBe("test-tote-bag");
    expect((await store.findProduct("test-tote-bag")).price).toBe(1200);
  });

  it("validates required fields", async () => {
    await expect(store.saveProduct({ ...baseProduct, name: "" })).rejects.toThrow(
      /اسم المنتج/
    );
    await expect(store.saveProduct({ ...baseProduct, price: 0 })).rejects.toThrow(
      /السعر/
    );
    await expect(
      store.saveProduct({ ...baseProduct, brand: "nope" })
    ).rejects.toThrow(/المتجر/);
    await expect(
      store.saveProduct({ ...baseProduct, oldPrice: 100 })
    ).rejects.toThrow(/السعر القديم/);
    await expect(
      store.saveProduct({ ...baseProduct, image: "" })
    ).rejects.toThrow(/صورة/);
  });

  it("deletes a product", async () => {
    await store.deleteProduct("test-tote-bag");
    expect(await store.findProduct("test-tote-bag")).toBeNull();
    await expect(store.deleteProduct("test-tote-bag")).rejects.toThrow(/مش موجود/);
  });

  it("filters published products for the storefront", async () => {
    const hidden = await store.saveProduct({
      ...baseProduct,
      name: "Hidden Bag",
      active: false,
    });
    const products = await store.listProducts();
    expect(store.productsInCategory(products, "women").some((p) => p.slug === hidden.slug)).toBe(
      false
    );
    await store.deleteProduct(hidden.slug);
  });
});

describe("brands & categories", () => {
  it("adds a brand and refuses to delete one that has products", async () => {
    const brand = await store.saveBrand({
      name: "Test Brand",
      city: "الجيزة",
      bio: "براند تجربة",
    });
    expect(brand.slug).toBe("test-brand");
    expect((await store.listBrands()).some((b) => b.slug === "test-brand")).toBe(true);

    const product = await store.saveProduct({ ...baseProduct, name: "Brand Bag" });
    const update = await store.saveBrand(
      { ...brand, name: "Test Brand", city: "الإسكندرية" },
      "test-brand"
    );
    expect(update.city).toBe("الإسكندرية");

    const other = await store.saveProduct({
      ...baseProduct,
      name: "Other Bag",
      brand: "test-brand",
    });
    await expect(store.deleteBrand("test-brand")).rejects.toThrow(/منتج/);

    await store.deleteProduct(other.slug);
    await store.deleteProduct(product.slug);
    await store.deleteBrand("test-brand");
    expect((await store.listBrands()).some((b) => b.slug === "test-brand")).toBe(false);
  });

  it("renames a category and moves its products with it", async () => {
    const category = await store.saveCategory({
      name: "Test Category",
      tagline: "فئة تجربة",
      image: "/images/cat-women.jpg",
    });
    const product = await store.saveProduct({
      ...baseProduct,
      name: "Category Bag",
      category: category.slug,
    });

    await store.saveCategory(
      { ...category, name: "Test Category Renamed" },
      category.slug
    );
    const renamed = (await store.getCatalog()).categories.find((c) =>
      c.name.includes("Renamed")
    );
    expect(renamed).toBeTruthy();
    expect((await store.findProduct(product.slug)).category).toBe(renamed.slug);

    await store.deleteProduct(product.slug);
    await store.deleteCategory(renamed.slug);
  });
});

describe("orders", () => {
  const order = {
    number: "MRY-999001",
    customer: {
      name: "سارة محمد",
      phone: "01012345678",
      governorate: "القاهرة",
      city: "مدينة نصر",
      address: "شارع ١٢، عمارة ٣",
      payment: "الدفع عند الاستلام",
      coupon: "MARYMA20",
    },
    items: [
      { slug: "burgundy-baguette", name: "باجيت", color: "بورجوندي", qty: 1, price: 2450 },
    ],
    subtotal: 2450,
    shipping: 0,
    discount: 490,
    total: 1960,
  };

  it("saves an order and finds it by number", async () => {
    const saved = await store.saveOrder(order);
    expect(saved.status).toBe("قيد التجهيز");
    const found = await store.findOrder("mry-999001");
    expect(found.total).toBe(1960);
    expect((await store.listOrders()).length).toBe(1);
  });

  it("does not duplicate the same order number", async () => {
    await store.saveOrder(order);
    expect((await store.listOrders()).length).toBe(1);
  });

  it("validates the customer", async () => {
    await expect(
      store.saveOrder({ ...order, number: "MRY-999002", customer: { ...order.customer, phone: "123" } })
    ).rejects.toThrow(/موبايل/);
    await expect(
      store.saveOrder({ ...order, number: "MRY-999003", items: [] })
    ).rejects.toThrow(/فاضي/);
  });

  it("updates the order status", async () => {
    await store.updateOrderStatus("MRY-999001", "تم الشحن");
    expect((await store.findOrder("MRY-999001")).status).toBe("تم الشحن");
    await expect(
      store.updateOrderStatus("MRY-999001", "حاجة غريبة")
    ).rejects.toThrow(/حالة/);
    await expect(store.updateOrderStatus("MRY-000000", "تم الشحن")).rejects.toThrow(
      /مش موجود/
    );
  });
});

describe("settings", () => {
  it("saves shipping fees, coupons and announcements", async () => {
    const settings = await store.saveSettings({
      freeShipping: 2000,
      shippingFee: 75,
      coupons: [
        { code: "test15", percent: 15, label: "خصم ١٥٪" },
        { code: "", percent: 5 },
      ],
      announce: ["رسالة أولى", "", "رسالة تالتة"],
    });

    expect(settings.freeShipping).toBe(2000);
    expect(settings.shippingFee).toBe(75);
    expect(settings.coupons).toEqual([
      { code: "TEST15", percent: 15, label: "خصم ١٥٪" },
    ]);
    expect(settings.announce).toEqual(["رسالة أولى", "رسالة تالتة"]);

    const onDisk = JSON.parse(readFileSync(store.DB_PATH, "utf8"));
    expect(onDisk.settings.freeShipping).toBe(2000);
  });

  it("falls back to the default coupons when the list is emptied", async () => {
    const settings = await store.saveSettings({ coupons: [] });
    expect(settings.coupons.map((c) => c.code)).toEqual(["MARYMA20", "WELCOME10"]);
  });
});

describe("image uploads", () => {
  it("rejects anything that is not an image", async () => {
    await expect(
      store.saveUpload({ filename: "x.txt", dataUrl: "data:text/plain;base64,aGk=" })
    ).rejects.toThrow(/صورة/);
  });

  it("writes a png into public/uploads", async () => {
    const png =
      "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==";
    const upload = await store.saveUpload({ filename: "Test Image", dataUrl: png });
    expect(upload.path).toMatch(/^\/uploads\/test-image-[a-z0-9]+\.png$/);
    const file = path.join(process.cwd(), "public", upload.path);
    expect(existsSync(file)).toBe(true);
    rmSync(file, { force: true });
  });
});
