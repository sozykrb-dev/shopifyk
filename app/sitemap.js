import { PRODUCTS, CATEGORIES, BRANDS } from "@/lib/data";

const BASE = "https://maryma.shop";

export default function sitemap() {
  const staticPages = [
    "",
    "/brands",
    "/offers",
    "/stores",
    "/help",
    "/about",
    "/track",
    "/wishlist",
  ].map((path) => ({
    url: `${BASE}${path}`,
    lastModified: new Date(),
    changeFrequency: path === "" ? "daily" : "weekly",
    priority: path === "" ? 1 : 0.7,
  }));

  const categories = CATEGORIES.map((c) => ({
    url: `${BASE}/category/${c.slug}`,
    lastModified: new Date(),
    changeFrequency: "weekly",
    priority: 0.8,
  }));

  const products = PRODUCTS.map((p) => ({
    url: `${BASE}/product/${p.slug}`,
    lastModified: new Date(),
    changeFrequency: "weekly",
    priority: 0.9,
  }));

  const brands = BRANDS.map((b) => ({
    url: `${BASE}/brand/${b.slug}`,
    lastModified: new Date(),
    changeFrequency: "weekly",
    priority: 0.6,
  }));

  return [...staticPages, ...categories, ...products, ...brands];
}
