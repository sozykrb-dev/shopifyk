import React from "react";
import { describe, it, expect, vi } from "vitest";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ShopProvider } from "@/components/ShopProvider";
import Footer from "@/components/Footer";
import HomeTabs from "@/components/HomeTabs";
import JsonLd from "@/components/JsonLd";
import { SITE, CATEGORIES, bestSellers, newArrivals, onSale } from "@/lib/data";

vi.mock("next/navigation", () => ({
  usePathname: () => "/",
  useRouter: () => ({ push: vi.fn() }),
  useSearchParams: () => new URLSearchParams(),
}));

describe("Footer", () => {
  it("lists every category, contact details and social links", () => {
    render(<ShopProvider><Footer /></ShopProvider>);

    // the "تسوقي" column lists the first six categories
    for (const category of CATEGORIES.slice(0, 6)) {
      expect(screen.getAllByText(category.name).length).toBeGreaterThan(0);
    }
    expect(document.querySelectorAll(".footer-links a").length).toBeGreaterThan(10);
    expect(screen.getByText(SITE.phone)).toBeInTheDocument();
    expect(screen.getByText(SITE.email)).toBeInTheDocument();
    expect(screen.getByText(SITE.address)).toBeInTheDocument();

    for (const social of ["انستجرام", "فيسبوك", "تيك توك", "واتساب"]) {
      expect(screen.getByLabelText(social)).toBeInTheDocument();
    }
    expect(screen.getByLabelText("واتساب")).toHaveAttribute(
      "href",
      `https://wa.me/${SITE.whatsapp}`
    );
  });

  it("links to the help, tracking and store pages", () => {
    render(<ShopProvider><Footer /></ShopProvider>);
    const hrefs = [...document.querySelectorAll(".site-footer a")].map((a) =>
      a.getAttribute("href")
    );
    for (const href of ["/track", "/help", "/stores", "/about", "/brands", "/offers"]) {
      expect(hrefs).toContain(href);
    }
  });
});

describe("HomeTabs", () => {
  it("shows best sellers first", () => {
    render(
      <ShopProvider>
        <HomeTabs />
      </ShopProvider>
    );
    const cards = document.querySelectorAll(".product-card");
    expect(cards).toHaveLength(bestSellers().length);
    expect(document.querySelector(".pill-tab.active").textContent).toBe(
      "الأكثر مبيعًا"
    );
  });

  it("switches to new arrivals and offers", async () => {
    const user = userEvent.setup();
    render(
      <ShopProvider>
        <HomeTabs />
      </ShopProvider>
    );

    await user.click(screen.getByText("وصل حديثًا"));
    expect(document.querySelector(".pill-tab.active").textContent).toBe("وصل حديثًا");
    expect(document.querySelectorAll(".product-card")).toHaveLength(
      newArrivals().length
    );
    expect(document.querySelector(".section-link")).toHaveAttribute(
      "href",
      "/search?q=شنط"
    );

    await user.click(screen.getByText("أقوى العروض"));
    expect(document.querySelectorAll(".product-card")).toHaveLength(
      Math.min(onSale().length, 8)
    );
    expect(document.querySelector(".section-link")).toHaveAttribute("href", "/offers");
  });
});

describe("JsonLd", () => {
  it("serialises structured data into a script tag", () => {
    render(<JsonLd data={{ "@type": "Store", name: "MARYMA" }} />);
    const script = document.querySelector('script[type="application/ld+json"]');
    expect(script).toBeTruthy();
    expect(JSON.parse(script.innerHTML)).toEqual({
      "@type": "Store",
      name: "MARYMA",
    });
  });
});
