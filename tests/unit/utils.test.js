import { describe, it, expect } from "vitest";
import {
  CURRENCIES,
  convert,
  formatPrice,
  discountPercent,
  arabicNumber,
  slugify,
} from "@/lib/utils";

describe("currencies", () => {
  it("uses EGP as the base currency", () => {
    expect(CURRENCIES.EGP.rate).toBe(1);
    expect(CURRENCIES.SAR.rate).toBeGreaterThan(0);
    expect(CURRENCIES.USD.rate).toBeGreaterThan(0);
  });

  it("converts EGP to each supported currency", () => {
    expect(convert(1000, "EGP")).toBe(1000);
    expect(convert(1000, "USD")).toBeCloseTo(20.5, 5);
    expect(convert(1000, "SAR")).toBeCloseTo(76, 5);
    expect(convert(1000, "AED")).toBeCloseTo(74, 5);
  });

  it("falls back to EGP for unknown currencies", () => {
    expect(convert(500, "XYZ")).toBe(500);
  });
});

describe("formatPrice", () => {
  it("formats EGP with thousands separators and the arabic symbol", () => {
    expect(formatPrice(2450)).toBe("2,450 ج.م");
  });

  it("rounds EGP prices to whole pounds", () => {
    expect(formatPrice(1999.6)).toBe("2,000 ج.م");
  });

  it("formats USD with a leading dollar sign", () => {
    expect(formatPrice(1000, "USD")).toBe("$20.50");
  });

  it("formats SAR and AED with two decimals and their symbols", () => {
    expect(formatPrice(1000, "SAR")).toBe("76.00 ر.س");
    expect(formatPrice(1000, "AED")).toBe("74.00 د.إ");
  });
});

describe("discountPercent", () => {
  it("computes the saving percentage", () => {
    expect(discountPercent(2450, 3100)).toBe(21);
    expect(discountPercent(100, 200)).toBe(50);
  });

  it("returns 0 when there is no real discount", () => {
    expect(discountPercent(100, null)).toBe(0);
    expect(discountPercent(100, 100)).toBe(0);
    expect(discountPercent(100, 80)).toBe(0);
  });
});

describe("helpers", () => {
  it("renders arabic-indic numbers", () => {
    expect(arabicNumber(1234)).toBe("١٬٢٣٤");
  });

  it("slugifies text", () => {
    expect(slugify("  Sahara Leather Bag ")).toBe("sahara-leather-bag");
  });
});
