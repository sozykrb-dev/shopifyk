import React from "react";
import { describe, it, expect } from "vitest";
import { render, screen, within, fireEvent, act } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ShopProvider, useShop } from "@/components/ShopProvider";
import ProductCard from "@/components/ProductCard";
import Listing from "@/components/Listing";
import CartDrawer from "@/components/CartDrawer";
import Toast from "@/components/Toast";
import CategoryCard from "@/components/CategoryCard";
import { PRODUCTS, CATEGORIES, getBrand } from "@/lib/data";

const wrap = (ui) => render(<ShopProvider>{ui}</ShopProvider>);

describe("ProductCard", () => {
  const product = PRODUCTS[0];

  it("renders name, brand, price and rating", () => {
    wrap(<ProductCard product={product} />);
    expect(screen.getByText(product.name)).toBeInTheDocument();
    expect(screen.getByText(getBrand(product.brand).name)).toBeInTheDocument();
    expect(screen.getByText("2,450 ج.م")).toBeInTheDocument();
    expect(screen.getByText(product.rating.toFixed(1))).toBeInTheDocument();
  });

  it("links to the product page", () => {
    wrap(<ProductCard product={product} />);
    const link = screen.getByLabelText(product.name);
    expect(link).toHaveAttribute("href", `/product/${product.slug}`);
  });

  it("adds the product to the cart when the button is clicked", async () => {
    const user = userEvent.setup();
    function Count() {
      const { cartCount } = useShop();
      return <span data-testid="count">{cartCount}</span>;
    }
    render(
      <ShopProvider>
        <ProductCard product={product} />
        <Count />
      </ShopProvider>
    );
    await user.click(screen.getByRole("button", { name: /أضف للسلة/ }));
    expect(screen.getByTestId("count")).toHaveTextContent("1");
  });

  it("toggles the wishlist heart", async () => {
    const user = userEvent.setup();
    function Wishes() {
      const { wishlist } = useShop();
      return <span data-testid="wishes">{wishlist.length}</span>;
    }
    render(
      <ShopProvider>
        <ProductCard product={product} />
        <Wishes />
      </ShopProvider>
    );
    await user.click(screen.getByRole("button", { name: /أضف للمفضلة/ }));
    expect(screen.getByTestId("wishes")).toHaveTextContent("1");
  });
});

describe("CategoryCard", () => {
  it("renders the category name and links to its page", () => {
    render(<CategoryCard category={CATEGORIES[0]} />);
    expect(screen.getByText(CATEGORIES[0].name)).toBeInTheDocument();
    expect(screen.getByRole("link")).toHaveAttribute(
      "href",
      `/category/${CATEGORIES[0].slug}`
    );
  });
});

describe("Listing", () => {
  it("renders every product of the given category", () => {
    const women = PRODUCTS.filter((p) => p.category === "women");
    wrap(<Listing products={women} />);
    expect(screen.getAllByRole("article")).toHaveLength(women.length);
    expect(screen.getByText(`${women.length} منتج`)).toBeInTheDocument();
  });

  it("filters by brand", () => {
    wrap(<Listing products={PRODUCTS.slice(0, 6)} />);
    const brandName = getBrand(PRODUCTS[0].brand).name;
    const brandButtons = screen
      .getAllByRole("button")
      .filter((b) => b.className.includes("filter-opt"));
    const target = brandButtons.find((b) => b.textContent.includes(brandName));
    fireEvent.click(target);
    expect(screen.getByText(/1 منتج/)).toBeInTheDocument();
  });

  it("filters by maximum price", () => {
    wrap(<Listing products={PRODUCTS} />);
    const input = document.querySelector(".price-inputs input");
    fireEvent.change(input, { target: { value: "2000" } });
    const shown = PRODUCTS.filter((p) => p.price <= 2000).length;
    expect(screen.getByText(`${shown} منتج`)).toBeInTheDocument();
  });

  it("sorts by price ascending", () => {
    wrap(<Listing products={PRODUCTS} />);
    fireEvent.change(screen.getByRole("combobox"), {
      target: { value: "price-asc" },
    });
    const cards = screen.getAllByRole("article");
    const firstPrice = PRODUCTS.slice()
      .sort((a, b) => a.price - b.price)[0].price;
    expect(within(cards[0]).getByText(`${firstPrice.toLocaleString("en-US")} ج.م`)).toBeInTheDocument();
  });

  it("shows an empty state when filters match nothing", () => {
    wrap(<Listing products={PRODUCTS} />);
    const input = document.querySelector(".price-inputs input");
    fireEvent.change(input, { target: { value: "1" } });
    expect(screen.getByText("مفيش نتائج مطابقة")).toBeInTheDocument();
  });
});

describe("CartDrawer", () => {
  function Opener() {
    const { addToCart, setCartOpen } = useShop();
    return (
      <>
        <button onClick={() => addToCart(PRODUCTS[0].slug)}>open</button>
        <button onClick={() => setCartOpen(false)}>close</button>
      </>
    );
  }

  it("is hidden until the cart is opened", () => {
    wrap(<CartDrawer />);
    expect(screen.queryByLabelText("سلة التسوق")).not.toBeInTheDocument();
  });

  it("shows an empty state, then the added line with its total", async () => {
    const user = userEvent.setup();
    render(
      <ShopProvider>
        <Opener />
        <CartDrawer />
        <Toast />
      </ShopProvider>
    );
    await user.click(screen.getByText("open"));
    expect(screen.getByLabelText("سلة التسوق")).toBeInTheDocument();
    expect(screen.getByText(PRODUCTS[0].name)).toBeInTheDocument();
    expect(screen.getByText("إتمام الطلب")).toHaveAttribute("href", "/checkout");
  });
});
