import React from "react";
import { describe, it, expect, vi } from "vitest";
import { render, screen, act, waitFor } from "@testing-library/react";
import { ShopProvider, useShop } from "@/components/ShopProvider";
import { PRODUCTS, GOVERNORATES } from "@/lib/data";

// expose the context on a global so tests can drive it directly
let shop;
function Probe() {
  shop = useShop();
  return (
    <div>
      <span data-testid="count">{shop.cartCount}</span>
      <span data-testid="subtotal">{shop.subtotal}</span>
      <span data-testid="total">{shop.total}</span>
      <span data-testid="shipping">{shop.shipping}</span>
      <span data-testid="wishlist">{shop.wishlist.join(",")}</span>
      <span data-testid="currency">{shop.currency}</span>
      <span data-testid="orders">{shop.orders.length}</span>
    </div>
  );
}

const setup = () => render(<ShopProvider><Probe /></ShopProvider>);

describe("ShopProvider — cart", () => {
  it("starts empty", () => {
    setup();
    expect(screen.getByTestId("count")).toHaveTextContent("0");
    expect(screen.getByTestId("subtotal")).toHaveTextContent("0");
  });

  it("adds a product with its first colour", async () => {
    setup();
    const product = PRODUCTS[0];
    act(() => shop.addToCart(product.slug));
    await waitFor(() => expect(screen.getByTestId("count")).toHaveTextContent("1"));
    expect(shop.cart[0]).toMatchObject({
      slug: product.slug,
      color: product.colors[0].name,
      qty: 1,
    });
    expect(screen.getByTestId("subtotal")).toHaveTextContent(String(product.price));
  });

  it("merges the same product/colour instead of duplicating the line", () => {
    setup();
    const product = PRODUCTS[0];
    act(() => shop.addToCart(product.slug, product.colors[0].name, 1));
    act(() => shop.addToCart(product.slug, product.colors[0].name, 2));
    expect(shop.cart).toHaveLength(1);
    expect(shop.cart[0].qty).toBe(3);
  });

  it("keeps different colours as separate lines", () => {
    setup();
    const product = PRODUCTS[0];
    act(() => shop.addToCart(product.slug, product.colors[0].name));
    act(() => shop.addToCart(product.slug, product.colors[1].name));
    expect(shop.cart).toHaveLength(2);
  });

  it("updates quantity and removes a line at zero", () => {
    setup();
    const product = PRODUCTS[0];
    act(() => shop.addToCart(product.slug, product.colors[0].name, 2));
    act(() => shop.updateQty(product.slug, product.colors[0].name, 5));
    expect(shop.cart[0].qty).toBe(5);

    act(() => shop.updateQty(product.slug, product.colors[0].name, 0));
    expect(shop.cart).toHaveLength(0);
  });

  it("caps a single line at 10 units", () => {
    setup();
    const product = PRODUCTS[0];
    act(() => shop.addToCart(product.slug, product.colors[0].name, 1));
    act(() => shop.updateQty(product.slug, product.colors[0].name, 99));
    expect(shop.cart[0].qty).toBe(10);
  });

  it("removes a specific line", () => {
    setup();
    const [a, b] = PRODUCTS;
    act(() => shop.addToCart(a.slug, a.colors[0].name));
    act(() => shop.addToCart(b.slug, b.colors[0].name));
    act(() => shop.removeFromCart(a.slug, a.colors[0].name));
    expect(shop.cart).toHaveLength(1);
    expect(shop.cart[0].slug).toBe(b.slug);
  });
});

describe("ShopProvider — shipping and totals", () => {
  it("charges shipping below the free-shipping threshold", () => {
    setup();
    const cheap = PRODUCTS.find((p) => p.price < 1500);
    act(() => shop.addToCart(cheap.slug, cheap.colors[0].name));
    expect(shop.shipping).toBe(60);
    expect(shop.total).toBe(cheap.price + 60);
  });

  it("makes shipping free above the threshold", () => {
    setup();
    const pricey = PRODUCTS.find((p) => p.price >= 1500);
    act(() => shop.addToCart(pricey.slug, pricey.colors[0].name));
    expect(shop.shipping).toBe(0);
    expect(shop.total).toBe(pricey.price);
  });

  it("looks up governorate shipping fees", () => {
    setup();
    const cairo = GOVERNORATES.find((g) => g.name === "القاهرة");
    const aswan = GOVERNORATES.find((g) => g.name === "أسوان");
    expect(shop.shippingFor("القاهرة")).toBe(cairo.fee);
    expect(shop.shippingFor("أسوان")).toBe(aswan.fee);
    expect(shop.shippingFor("مكان مش موجود")).toBe(60);
  });
});

describe("ShopProvider — wishlist, currency and orders", () => {
  it("toggles wishlist entries", () => {
    setup();
    act(() => shop.toggleWishlist("burgundy-baguette"));
    expect(screen.getByTestId("wishlist")).toHaveTextContent("burgundy-baguette");
    act(() => shop.toggleWishlist("burgundy-baguette"));
    expect(screen.getByTestId("wishlist")).toHaveTextContent("");
  });

  it("switches currency", () => {
    setup();
    act(() => shop.setCurrency("USD"));
    expect(screen.getByTestId("currency")).toHaveTextContent("USD");
  });

  it("places an order with the discounted total and clears the cart", async () => {
    setup();
    const product = PRODUCTS[0];
    act(() => shop.addToCart(product.slug, product.colors[0].name, 1));

    let order;
    act(() => {
      order = shop.placeOrder(
        {
          name: "منة عبد الرحمن",
          phone: "01012345678",
          governorate: "القاهرة",
          city: "المعادي",
          address: "شارع ١٠، عمارة ٣",
          payment: "الدفع عند الاستلام",
          coupon: "MARYMA20",
        },
        { subtotal: product.price, shipping: 0, discount: 490, total: product.price - 490 }
      );
    });

    expect(order.number).toMatch(/^MRY-\d{6}$/);
    expect(order.total).toBe(product.price - 490);
    expect(order.discount).toBe(490);
    expect(order.items).toHaveLength(1);
    expect(order.items[0]).toMatchObject({ slug: product.slug, qty: 1 });
    expect(order.status).toBe("قيد التجهيز");

    await waitFor(() => expect(screen.getByTestId("orders")).toHaveTextContent("1"));
    expect(screen.getByTestId("count")).toHaveTextContent("0");
  });

  it("persists the cart in localStorage", async () => {
    setup();
    const product = PRODUCTS[0];
    act(() => shop.addToCart(product.slug, product.colors[0].name));
    await waitFor(() =>
      expect(window.localStorage.getItem("maryma:cart")).toContain(product.slug)
    );
  });
});
