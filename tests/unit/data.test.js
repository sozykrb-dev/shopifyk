import { describe, it, expect } from "vitest";
import { existsSync } from "node:fs";
import { join } from "node:path";
import {
  PRODUCTS,
  CATEGORIES,
  BRANDS,
  STORES,
  GOVERNORATES,
  FAQ,
  SITE,
  FREE_SHIPPING_THRESHOLD,
  getProduct,
  getBrand,
  getCategory,
  productsByCategory,
  productsByBrand,
  categoryCount,
  relatedProducts,
  searchProducts,
  bestSellers,
  newArrivals,
  onSale,
  brandColor,
} from "@/lib/data";

const unique = (list) => new Set(list).size === list.length;

describe("catalog integrity", () => {
  it("has products, categories, brands and stores", () => {
    expect(PRODUCTS.length).toBeGreaterThanOrEqual(12);
    expect(CATEGORIES.length).toBe(7);
    expect(BRANDS.length).toBeGreaterThanOrEqual(6);
    expect(STORES.length).toBeGreaterThan(0);
  });

  it("uses unique slugs everywhere", () => {
    expect(unique(PRODUCTS.map((p) => p.slug))).toBe(true);
    expect(unique(CATEGORIES.map((c) => c.slug))).toBe(true);
    expect(unique(BRANDS.map((b) => b.slug))).toBe(true);
  });

  it("points every product at an existing category and brand", () => {
    for (const product of PRODUCTS) {
      expect(getCategory(product.category), product.slug).toBeTruthy();
      expect(getBrand(product.brand), product.slug).toBeTruthy();
    }
  });

  it("ships an image file on disk for every product and category", () => {
    for (const product of PRODUCTS) {
      const file = join(process.cwd(), "public", product.image);
      expect(existsSync(file), `missing image ${product.image}`).toBe(true);
    }
    for (const category of CATEGORIES) {
      const file = join(process.cwd(), "public", category.image);
      expect(existsSync(file), `missing image ${category.image}`).toBe(true);
    }
  });

  it("keeps prices sane", () => {
    for (const p of PRODUCTS) {
      expect(p.price, p.slug).toBeGreaterThan(0);
      expect(Number.isFinite(p.price)).toBe(true);
      if (p.oldPrice) {
        expect(p.oldPrice, p.slug).toBeGreaterThan(p.price);
      }
      expect(p.colors.length, p.slug).toBeGreaterThan(0);
      expect(p.details.length, p.slug).toBeGreaterThan(0);
      expect(p.rating, p.slug).toBeGreaterThanOrEqual(0);
      expect(p.rating, p.slug).toBeLessThanOrEqual(5);
      expect(p.stock, p.slug).toBeGreaterThanOrEqual(0);
    }
  });

  it("gives each category at least one product", () => {
    for (const category of CATEGORIES) {
      expect(categoryCount(category.slug), category.slug).toBeGreaterThan(0);
    }
  });

  it("links every store branch to a real brand", () => {
    for (const store of STORES) {
      expect(getBrand(store.brand), store.brand).toBeTruthy();
    }
  });

  it("has shipping fees and an FAQ for the help page", () => {
    expect(GOVERNORATES.length).toBeGreaterThanOrEqual(20);
    for (const gov of GOVERNORATES) {
      expect(gov.fee).toBeGreaterThan(0);
    }
    expect(GOVERNORATES.some((g) => g.name === "القاهرة")).toBe(true);
    expect(FAQ.length).toBeGreaterThan(0);
    expect(SITE.phone).toBeTruthy();
    expect(FREE_SHIPPING_THRESHOLD).toBe(1500);
  });

  it("generates a stable brand colour per brand", () => {
    expect(brandColor(BRANDS[0].slug)).toMatch(/^#[0-9a-f]{6}$/i);
    expect(brandColor(BRANDS[0].slug)).toBe(brandColor(BRANDS[0].slug));
  });
});

describe("catalog selectors", () => {
  it("finds products and returns undefined for unknown slugs", () => {
    expect(getProduct(PRODUCTS[0].slug)).toBeTruthy();
    expect(getProduct("does-not-exist")).toBeUndefined();
  });

  it("filters by category and by brand", () => {
    const women = productsByCategory("women");
    expect(women.length).toBeGreaterThan(0);
    expect(women.every((p) => p.category === "women")).toBe(true);

    const brandSlug = BRANDS[1].slug;
    const byBrand = productsByBrand(brandSlug);
    expect(byBrand.every((p) => p.brand === brandSlug)).toBe(true);
  });

  it("recommends related products without repeating itself", () => {
    const product = PRODUCTS[0];
    const related = relatedProducts(product, 4);
    expect(related).toHaveLength(4);
    expect(related.some((p) => p.slug === product.slug)).toBe(false);
    expect(unique(related.map((p) => p.slug))).toBe(true);
  });

  it("searches by product name, brand and category", () => {
    expect(searchProducts("باجيت").length).toBeGreaterThan(0);
    expect(searchProducts("زيتون").length).toBeGreaterThan(0);
    expect(searchProducts("سواريه").length).toBeGreaterThan(0);
    expect(searchProducts("")).toHaveLength(0);
    expect(searchProducts("zzzzz")).toHaveLength(0);
  });

  it("sorts best sellers by review count", () => {
    const list = bestSellers();
    const reviews = list.map((p) => p.reviews);
    expect([...reviews].sort((a, b) => b - a)).toEqual(reviews);
  });

  it("sorts new arrivals by creation date", () => {
    const list = newArrivals();
    const created = list.map((p) => p.created);
    expect([...created].sort((a, b) => b - a)).toEqual(created);
  });

  it("lists only discounted products in the offers feed", () => {
    const sale = onSale();
    expect(sale.length).toBeGreaterThan(0);
    expect(sale.every((p) => p.oldPrice && p.oldPrice > p.price)).toBe(true);
  });
});
