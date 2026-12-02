import { promises as fs } from "node:fs";
import path from "node:path";
import {
  PRODUCTS as SEED_PRODUCTS,
  BRANDS as SEED_BRANDS,
  CATEGORIES as SEED_CATEGORIES,
  STORES,
  GOVERNORATES,
  FREE_SHIPPING_THRESHOLD,
} from "./data";
import { slugify } from "./utils";

/**
 * Tiny JSON "database" for the storefront + admin dashboard.
 *
 * Everything the store shows (products, brands, categories, shipping rules,
 * coupons) lives in `data/db.json`, seeded from `lib/data.js` on first run.
 * Admin edits are written back atomically. On read-only hosts (Vercel
 * serverless) writes are kept in memory for the life of the instance and the
 * API tells the UI that persistence is disabled.
 */

export const DB_PATH =
  process.env.MARYMA_DB_PATH || path.join(process.cwd(), "data", "db.json");

export const DEFAULT_COUPONS = [
  { code: "MARYMA20", percent: 20, label: "خصم ٢٠٪" },
  { code: "WELCOME10", percent: 10, label: "خصم ١٠٪" },
];

export const DEFAULT_SETTINGS = {
  storeName: "MARYMA",
  freeShipping: FREE_SHIPPING_THRESHOLD,
  shippingFee: 60,
  coupons: DEFAULT_COUPONS,
  announce: [
    "شحن سريع لكل أنحاء مصر",
    "دفع عند الاستلام",
    "استبدال واسترجاع خلال 14 يوم",
  ],
};

const ORDER_STATUSES = ["قيد التجهيز", "تم الشحن", "تم التوصيل", "ملغي"];

export const orderStatuses = () => [...ORDER_STATUSES];

const now = () => new Date().toISOString();

export const seedDb = () => ({
  version: 1,
  createdAt: now(),
  updatedAt: now(),
  settings: structuredClone(DEFAULT_SETTINGS),
  products: structuredClone(SEED_PRODUCTS),
  brands: structuredClone(SEED_BRANDS),
  categories: structuredClone(SEED_CATEGORIES),
  orders: [],
});

let cache = null;
let persistence = { writable: true, path: DB_PATH };

export const storageStatus = () => ({ ...persistence });

async function readFromDisk() {
  try {
    const raw = await fs.readFile(DB_PATH, "utf8");
    return JSON.parse(raw);
  } catch (error) {
    if (error.code === "ENOENT") return null;
    if (error instanceof SyntaxError) return null; // corrupt file → reseed
    throw error;
  }
}

async function persist(db) {
  try {
    await fs.mkdir(path.dirname(DB_PATH), { recursive: true });
    const tmp = `${DB_PATH}.${process.pid}.tmp`;
    await fs.writeFile(tmp, JSON.stringify(db, null, 2), "utf8");
    await fs.rename(tmp, DB_PATH);
    persistence = { writable: true, path: DB_PATH };
  } catch {
    // read-only filesystem: keep the copy in memory for this instance
    persistence = { writable: false, path: DB_PATH };
  }
  cache = db;
  return db;
}

export async function getDb() {
  if (cache) return cache;
  const fromDisk = await readFromDisk();
  if (fromDisk) {
    cache = { ...seedDb(), ...fromDisk };
    return cache;
  }
  return persist(seedDb());
}

/** mutate a clone of the db, then persist it */
export async function updateDb(mutator) {
  const current = await getDb();
  const draft = structuredClone(current);
  const result = mutator(draft);
  draft.updatedAt = now();
  await persist(draft);
  return result;
}

export async function getCatalog() {
  const db = await getDb();
  return {
    products: db.products,
    brands: db.brands,
    categories: db.categories,
    orders: db.orders,
    settings: { ...DEFAULT_SETTINGS, ...db.settings },
    stores: STORES,
    governorates: GOVERNORATES,
  };
}

export async function getSettings() {
  const db = await getDb();
  return { ...DEFAULT_SETTINGS, ...db.settings };
}

/* ------------------------------------------------------------------ shared */

export class ValidationError extends Error {
  constructor(message, field) {
    super(message);
    this.name = "ValidationError";
    this.field = field;
  }
}

export function uniqueSlug(items, desired, currentSlug = null) {
  const base =
    slugify(desired) ||
    `item-${Date.now().toString(36)}`;
  let slug = base;
  let i = 2;
  const taken = new Set(
    items.filter((item) => item.slug !== currentSlug).map((item) => item.slug)
  );
  while (taken.has(slug)) {
    slug = `${base}-${i}`;
    i += 1;
  }
  return slug;
}

const text = (value) => String(value ?? "").trim();
const num = (value) => {
  const n = Number(value);
  return Number.isFinite(n) ? n : 0;
};

/* ---------------------------------------------------------------- products */

export function validateProduct(input, catalog, currentSlug = null) {
  const name = text(input.name);
  if ([...name].length < 3) throw new ValidationError("اسم المنتج لازم ٣ حروف على الأقل", "name");

  const brand = catalog.brands.find((b) => b.slug === input.brand);
  if (!brand) throw new ValidationError("اختاري المتجر/الماركة", "brand");

  const category = catalog.categories.find((c) => c.slug === input.category);
  if (!category) throw new ValidationError("اختاري الفئة", "category");

  const price = num(input.price);
  if (price <= 0) throw new ValidationError("السعر لازم يكون أكبر من صفر", "price");

  const oldPrice = num(input.oldPrice);
  if (oldPrice && oldPrice <= price)
    throw new ValidationError("السعر القديم لازم يكون أكبر من السعر الحالي", "oldPrice");

  const image = text(input.image);
  if (!image) throw new ValidationError("ضيفي صورة للمنتج", "image");

  const colors = (Array.isArray(input.colors) ? input.colors : [])
    .map((c) => ({ name: text(c.name), hex: text(c.hex) || "#8d5b6b" }))
    .filter((c) => c.name);

  const details = (Array.isArray(input.details) ? input.details : [])
    .map(text)
    .filter(Boolean);

  const stock = Math.max(0, Math.round(num(input.stock)));
  const rating = Math.min(5, Math.max(0, num(input.rating) || 4.8));
  const reviews = Math.max(0, Math.round(num(input.reviews)));

  return {
    slug: uniqueSlug(catalog.products, input.slug || name, currentSlug),
    name,
    brand: brand.slug,
    category: category.slug,
    price,
    oldPrice: oldPrice || null,
    image,
    colors: colors.length ? colors : [{ name: "أسود", hex: "#1c1a1b" }],
    rating,
    reviews,
    stock,
    badge: text(input.badge) || null,
    desc: text(input.desc) || `${name} من ${brand.name} — ${category.name}.`,
    details: details.length ? details : ["جلد طبيعي", "بطانة قطنية", "ضمان ١٤ يوم"],
    created: Number(input.created) || Number(String(Date.now()).slice(0, 8)),
    active: input.active !== false,
  };
}

export async function listProducts() {
  const db = await getDb();
  return db.products;
}

export async function findProduct(slug) {
  const db = await getDb();
  return db.products.find((p) => p.slug === slug) || null;
}

export async function saveProduct(input, currentSlug = null) {
  const db = await getDb();
  const catalog = { products: db.products, brands: db.brands, categories: db.categories };
  const product = validateProduct(input, catalog, currentSlug);

  const exists = currentSlug
    ? db.products.some((p) => p.slug === currentSlug)
    : false;
  if (currentSlug && !exists) throw new ValidationError("المنتج مش موجود", "slug");

  await updateDb((draft) => {
    if (exists) {
      const index = draft.products.findIndex((p) => p.slug === currentSlug);
      draft.products[index] = { ...draft.products[index], ...product };
    } else {
      draft.products.unshift(product);
    }
  });
  return product;
}

export async function deleteProduct(slug) {
  const db = await getDb();
  if (!db.products.some((p) => p.slug === slug))
    throw new ValidationError("المنتج مش موجود", "slug");
  await updateDb((draft) => {
    draft.products = draft.products.filter((p) => p.slug !== slug);
  });
  return { slug };
}

/* ------------------------------------------------------------------ brands */

export function validateBrand(input, catalog, currentSlug = null) {
  const name = text(input.name);
  if ([...name].length < 2) throw new ValidationError("اسم المتجر مطلوب", "name");

  return {
    slug: uniqueSlug(catalog.brands, input.slug || name, currentSlug),
    name,
    nameEn: text(input.nameEn) || name,
    city: text(input.city) || "القاهرة",
    since: Number(input.since) || new Date().getFullYear(),
    rating: Math.min(5, Math.max(0, num(input.rating) || 4.8)),
    bio: text(input.bio) || `${name} — متجر موثق على ماريمة.`,
    logo: text(input.logo) || null,
    active: input.active !== false,
  };
}

export async function listBrands() {
  const db = await getDb();
  return db.brands;
}

export async function saveBrand(input, currentSlug = null) {
  const db = await getDb();
  const brand = validateBrand(
    input,
    { brands: db.brands },
    currentSlug
  );
  const exists = currentSlug ? db.brands.some((b) => b.slug === currentSlug) : false;
  if (currentSlug && !exists) throw new ValidationError("المتجر مش موجود", "slug");

  await updateDb((draft) => {
    if (exists) {
      const index = draft.brands.findIndex((b) => b.slug === currentSlug);
      draft.brands[index] = { ...draft.brands[index], ...brand };
      if (brand.slug !== currentSlug) {
        draft.products = draft.products.map((p) =>
          p.brand === currentSlug ? { ...p, brand: brand.slug } : p
        );
      }
    } else {
      draft.brands.push(brand);
    }
  });
  return brand;
}

export async function deleteBrand(slug) {
  const db = await getDb();
  if (!db.brands.some((b) => b.slug === slug))
    throw new ValidationError("المتجر مش موجود", "slug");
  const attached = db.products.filter((p) => p.brand === slug).length;
  if (attached > 0)
    throw new ValidationError(
      `في ${attached} منتج على المتجر ده — انقليهم أو امسحيهم الأول`,
      "brand"
    );
  await updateDb((draft) => {
    draft.brands = draft.brands.filter((b) => b.slug !== slug);
  });
  return { slug };
}

/* -------------------------------------------------------------- categories */

export function validateCategory(input, catalog, currentSlug = null) {
  const name = text(input.name);
  if (!name) throw new ValidationError("اسم الفئة مطلوب", "name");

  return {
    slug: uniqueSlug(catalog.categories, input.slug || name, currentSlug),
    name,
    nameEn: text(input.nameEn) || name,
    image: text(input.image) || "/images/cat-women.jpg",
    tagline: text(input.tagline) || "كل الستايلات في مكان واحد",
    active: input.active !== false,
  };
}

export async function saveCategory(input, currentSlug = null) {
  const db = await getDb();
  const category = validateCategory(
    input,
    { categories: db.categories },
    currentSlug
  );
  const exists = currentSlug
    ? db.categories.some((c) => c.slug === currentSlug)
    : false;
  if (currentSlug && !exists)
    throw new ValidationError("الفئة مش موجودة", "slug");

  await updateDb((draft) => {
    if (exists) {
      const index = draft.categories.findIndex((c) => c.slug === currentSlug);
      draft.categories[index] = { ...draft.categories[index], ...category };
      if (category.slug !== currentSlug) {
        draft.products = draft.products.map((p) =>
          p.category === currentSlug ? { ...p, category: category.slug } : p
        );
      }
    } else {
      draft.categories.push(category);
    }
  });
  return category;
}

export async function deleteCategory(slug) {
  const db = await getDb();
  if (!db.categories.some((c) => c.slug === slug))
    throw new ValidationError("الفئة مش موجودة", "slug");
  const attached = db.products.filter((p) => p.category === slug).length;
  if (attached > 0)
    throw new ValidationError(
      `في ${attached} منتج في الفئة دي — انقليهم أو امسحيهم الأول`,
      "category"
    );
  await updateDb((draft) => {
    draft.categories = draft.categories.filter((c) => c.slug !== slug);
  });
  return { slug };
}

/* ------------------------------------------------------------------ orders */

export function validateOrder(input) {
  const customer = input.customer || {};
  const items = (Array.isArray(input.items) ? input.items : []).map((item) => ({
    slug: text(item.slug),
    name: text(item.name),
    image: text(item.image),
    brand: text(item.brand),
    color: text(item.color),
    qty: Math.max(1, Math.round(num(item.qty))),
    price: num(item.price),
  }));
  if (!items.length) throw new ValidationError("الطلب فاضي", "items");
  if ([...text(customer.name)].length < 3)
    throw new ValidationError("اسم العميل مطلوب", "name");
  if (!/^0?1[0-9]\d{8}$/.test(text(customer.phone).replace(/\s/g, "")))
    throw new ValidationError("رقم موبايل غير صحيح", "phone");

  return {
    number: text(input.number) || `MRY-${Math.floor(100000 + Math.random() * 899999)}`,
    date: input.date || now(),
    customer: {
      name: text(customer.name),
      phone: text(customer.phone),
      phone2: text(customer.phone2),
      governorate: text(customer.governorate),
      city: text(customer.city),
      address: text(customer.address),
      notes: text(customer.notes),
      payment: text(customer.payment),
      coupon: customer.coupon ? text(customer.coupon) : null,
    },
    items,
    subtotal: num(input.subtotal),
    shipping: num(input.shipping),
    discount: num(input.discount),
    total: num(input.total),
    status: ORDER_STATUSES.includes(text(input.status))
      ? text(input.status)
      : "قيد التجهيز",
  };
}

export async function listOrders() {
  const db = await getDb();
  return db.orders;
}

export async function findOrder(number) {
  const db = await getDb();
  const wanted = text(number).toUpperCase();
  return (
    db.orders.find(
      (o) => String(o.number).toUpperCase() === wanted
    ) || null
  );
}

export async function saveOrder(input) {
  const order = validateOrder(input);
  let saved = order;
  await updateDb((draft) => {
    const index = draft.orders.findIndex((o) => o.number === order.number);
    if (index > -1) {
      saved = { ...draft.orders[index], ...order };
      draft.orders[index] = saved;
    } else {
      draft.orders.unshift(order);
      saved = order;
    }
  });
  return saved;
}

export async function updateOrderStatus(number, status) {
  const clean = text(status);
  if (!ORDER_STATUSES.includes(clean))
    throw new ValidationError("حالة غير معروفة", "status");
  await updateDb((draft) => {
    const order = draft.orders.find((o) => o.number === number);
    if (!order) throw new ValidationError("الطلب مش موجود", "number");
    order.status = clean;
    order.updatedAt = now();
  });
  return { number, status: clean };
}

/* ---------------------------------------------------------------- settings */

export function validateSettings(input) {
  const freeShipping = num(input.freeShipping);
  const shippingFee = num(input.shippingFee);
  if (freeShipping < 0) throw new ValidationError("حد الشحن المجاني غلط", "freeShipping");
  if (shippingFee < 0) throw new ValidationError("سعر الشحن غلط", "shippingFee");

  const coupons = (Array.isArray(input.coupons) ? input.coupons : [])
    .map((c) => ({
      code: text(c.code).toUpperCase(),
      percent: Math.min(90, Math.max(1, Math.round(num(c.percent)))),
      label: text(c.label),
    }))
    .filter((c) => c.code.length >= 3);

  const announce = (Array.isArray(input.announce) ? input.announce : [])
    .map(text)
    .filter(Boolean)
    .slice(0, 4);

  return {
    storeName: text(input.storeName) || "MARYMA",
    freeShipping,
    shippingFee,
    coupons: coupons.length ? coupons : DEFAULT_COUPONS,
    announce: announce.length ? announce : DEFAULT_SETTINGS.announce,
  };
}

export async function saveSettings(input) {
  const settings = validateSettings({ ...(await getSettings()), ...input });
  await updateDb((draft) => {
    draft.settings = settings;
  });
  return settings;
}

/* ------------------------------------------------------------------ uploads */

export async function saveUpload({ filename, dataUrl }) {
  const match = /^data:(image\/(png|jpe?g|webp|gif|avif));base64,(.+)$/i.exec(
    String(dataUrl || "")
  );
  if (!match) throw new ValidationError("ملف الصورة غير مدعوم", "file");
  const ext = match[2].toLowerCase().replace("jpeg", "jpg");
  const buffer = Buffer.from(match[3], "base64");
  if (buffer.length > 5 * 1024 * 1024)
    throw new ValidationError("الصورة أكبر من ٥ ميجا", "file");

  const base = slugify(filename || "image").slice(0, 40) || "image";
  const name = `${base}-${Date.now().toString(36)}.${ext}`;
  const dir = path.join(process.cwd(), "public", "uploads");

  try {
    await fs.mkdir(dir, { recursive: true });
    await fs.writeFile(path.join(dir, name), buffer);
  } catch {
    throw new ValidationError(
      "رفع الصور مش متاح على الاستضافة دي (نظام ملفات للقراءة فقط)",
      "file"
    );
  }
  return { path: `/uploads/${name}`, size: buffer.length };
}

/* ------------------------------------------------------- catalog selectors */
/* pure helpers shared by the server pages (they take the arrays from the db) */

const published = (products) => products.filter((p) => p.active !== false);

export const productsInCategory = (products, slug) =>
  published(products).filter((p) => p.category === slug);

export const productsInBrand = (products, slug) =>
  published(products).filter((p) => p.brand === slug);

export const searchIn = (products, brands, categories, query) => {
  const q = String(query || "").trim().toLowerCase();
  if (!q) return [];
  return published(products).filter((p) => {
    const brand = brands.find((b) => b.slug === p.brand);
    const category = categories.find((c) => c.slug === p.category);
    return (
      p.name.toLowerCase().includes(q) ||
      (brand &&
        (brand.name.includes(q) ||
          String(brand.nameEn || "").toLowerCase().includes(q))) ||
      (category && category.name.includes(q)) ||
      String(p.desc || "").includes(q)
    );
  });
};

export const bestSellersOf = (products) =>
  [...published(products)].sort((a, b) => b.reviews - a.reviews).slice(0, 8);

export const newArrivalsOf = (products) =>
  [...published(products)].sort((a, b) => b.created - a.created).slice(0, 8);

export const onSaleOf = (products) =>
  published(products).filter((p) => p.oldPrice && p.oldPrice > p.price);

export const relatedTo = (products, product, limit = 4) => {
  const live = published(products).filter((p) => p.slug !== product.slug);
  const same = live.filter((p) => p.category === product.category);
  const others = live.filter((p) => p.category !== product.category);
  return [...same, ...others].slice(0, limit);
};
