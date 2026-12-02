import { getCatalog } from "@/lib/store";

const BASE = "https://maryma.shop";

export default async function sitemap() {
  const { products: allProducts, categories: allCategories, brands: allBrands } =
    await getCatalog();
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

  const categories = allCategories.map((c) => ({
    url: `${BASE}/category/${c.slug}`,
    lastModified: new Date(),
    changeFrequency: "weekly",
    priority: 0.8,
  }));

  const products = allProducts.map((p) => ({
    url: `${BASE}/product/${p.slug}`,
    lastModified: new Date(),
    changeFrequency: "weekly",
    priority: 0.9,
  }));

  const brands = allBrands.map((b) => ({
    url: `${BASE}/brand/${b.slug}`,
    lastModified: new Date(),
    changeFrequency: "weekly",
    priority: 0.6,
  }));

  return [...staticPages, ...categories, ...products, ...brands];
}
