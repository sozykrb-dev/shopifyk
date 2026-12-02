import React from "react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, within, fireEvent, act, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ShopProvider, useShop } from "@/components/ShopProvider";
import Header from "@/components/Header";
import SearchModal from "@/components/SearchModal";
import ProductDetail from "@/components/ProductDetail";
import Newsletter from "@/components/Newsletter";
import Faq from "@/components/Faq";
import Toast from "@/components/Toast";
import { PRODUCTS, FAQ, CATEGORIES } from "@/lib/data";

const router = vi.hoisted(() => ({ push: vi.fn() }));

vi.mock("next/navigation", () => ({
  usePathname: () => "/",
  useRouter: () => router,
  useSearchParams: () => new URLSearchParams(),
}));

beforeEach(() => {
  router.push.mockClear();
});

const wrap = (ui) => render(<ShopProvider>{ui}</ShopProvider>);

function Badge() {
  const { cartCount, wishlist } = useShop();
  return (
    <span data-testid="badges">
      {cartCount}/{wishlist.length}
    </span>
  );
}

describe("Header", () => {
  it("renders the announcement bar, nav and logo", () => {
    wrap(<Header />);
    expect(screen.getByText(/شحن سريع لكل أنحاء مصر/)).toBeInTheDocument();
    expect(screen.getByText(/استبدال واسترجاع خلال 14 يوم/)).toBeInTheDocument();
    expect(screen.getByLabelText("القائمة الرئيسية")).toBeInTheDocument();
    expect(
      screen.getByLabelText("القائمة الرئيسية").querySelectorAll("a")
    ).toHaveLength(7);
    expect(screen.getAllByText("MARYMA").length).toBeGreaterThan(0);
  });

  it("marks the current page as active", () => {
    wrap(<Header />);
    const active = document.querySelector(".nav-link.active");
    expect(active).toBeTruthy();
    expect(active.textContent).toContain("الرئيسية");
  });

  it("switches the shop currency from the header menu", async () => {
    const user = userEvent.setup();
    render(
      <ShopProvider>
        <Header />
        <Badge />
      </ShopProvider>
    );

    const triggers = [...document.querySelectorAll(".header-meta button")];
    const currencyTrigger = triggers.find((b) => b.textContent.includes("EGP"));
    expect(currencyTrigger).toBeTruthy();

    await user.click(currencyTrigger);
    const usd = screen
      .getAllByRole("button")
      .find((b) => b.textContent.trim().startsWith("USD"));
    await user.click(usd);

    await waitFor(() =>
      expect(
        [...document.querySelectorAll(".header-meta button")].some((b) =>
          b.textContent.includes("USD")
        )
      ).toBe(true)
    );
  });

  it("shows the cart and wishlist counters", async () => {
    const user = userEvent.setup();
    function Seeds() {
      const { addToCart, toggleWishlist } = useShop();
      return (
        <>
          <button onClick={() => addToCart(PRODUCTS[0].slug, undefined, 2, true)}>
            seed-cart
          </button>
          <button onClick={() => toggleWishlist(PRODUCTS[1].slug)}>seed-wish</button>
        </>
      );
    }
    render(
      <ShopProvider>
        <Header />
        <Seeds />
      </ShopProvider>
    );

    await user.click(screen.getByText("seed-cart"));
    await user.click(screen.getByText("seed-wish"));
    await waitFor(() => {
      const badges = [...document.querySelectorAll(".site-header .badge-count")].map(
        (b) => b.textContent
      );
      expect(badges).toContain("2");
      expect(badges).toContain("1");
    });
  });

  it("opens the mobile drawer with category shortcuts", async () => {
    const user = userEvent.setup();
    wrap(<Header />);

    await user.click(screen.getByLabelText("القائمة"));
    const drawer = document.querySelector(".mobile-menu");
    expect(drawer).toBeTruthy();

    const names = [...drawer.querySelectorAll("a")].map((a) => a.textContent);
    for (const category of CATEGORIES.filter(
      (c) => !["women", "men", "travel", "evening"].includes(c.slug)
    )) {
      expect(names).toContain(category.name);
    }
    expect(drawer.querySelectorAll("a").length).toBeGreaterThanOrEqual(9);

    await user.click(within(drawer).getByLabelText("إغلاق"));
    expect(document.querySelector(".mobile-menu")).toBeNull();
  });

  it("opens the search overlay from the header", async () => {
    const user = userEvent.setup();
    wrap(
      <>
        <Header />
        <SearchModal />
      </>
    );
    await user.click(screen.getByLabelText("بحث"));
    expect(document.querySelector(".search-modal")).toBeTruthy();
  });
});

describe("SearchModal", () => {
  function Opener({ code = "سواريه" }) {
    const { setSearchOpen } = useShop();
    return (
      <button onClick={() => setSearchOpen(true)} data-code={code}>
        open-search
      </button>
    );
  }

  it("suggests results as you type and navigates on submit", async () => {
    const user = userEvent.setup();
    render(
      <ShopProvider>
        <Opener />
        <SearchModal />
      </ShopProvider>
    );
    await user.click(screen.getByText("open-search"));

    const input = document.querySelector(".search-input-wrap input");
    fireEvent.change(input, { target: { value: "سواريه" } });

    await waitFor(() => {
      expect(document.querySelectorAll(".search-result").length).toBeGreaterThan(0);
    });

    fireEvent.submit(document.querySelector(".search-input-wrap"));
    await waitFor(() =>
      expect(router.push).toHaveBeenCalledWith("/search?q=%D8%B3%D9%88%D8%A7%D8%B1%D9%8A%D9%87")
    );
    expect(document.querySelector(".search-modal")).toBeNull();
  });

  it("closes on Escape", async () => {
    const user = userEvent.setup();
    render(
      <ShopProvider>
        <Opener />
        <SearchModal />
      </ShopProvider>
    );
    await user.click(screen.getByText("open-search"));
    expect(document.querySelector(".search-modal")).toBeTruthy();
    fireEvent.keyDown(document, { key: "Escape" });
    await waitFor(() =>
      expect(document.querySelector(".search-modal")).toBeNull()
    );
  });
});

describe("ProductDetail", () => {
  const product = PRODUCTS[0];

  it("renders the product, brand and price", () => {
    wrap(<ProductDetail product={product} />);
    expect(document.querySelector(".pdp-title").textContent).toBe(product.name);
    expect(screen.getByText("2,450 ج.م")).toBeInTheDocument();
    expect(screen.getByText(product.details[1])).toBeInTheDocument();
  });

  it("changes colour and quantity, then adds them to the cart", async () => {
    const user = userEvent.setup();
    render(
      <ShopProvider>
        <ProductDetail product={product} />
        <Badge />
      </ShopProvider>
    );

    await user.click(screen.getByLabelText(product.colors[1].name));
    expect(document.querySelector(".opt-label .val").textContent).toBe(
      product.colors[1].name
    );

    await user.click(screen.getByLabelText("زيادة"));
    await user.click(screen.getByLabelText("زيادة"));
    expect(document.querySelector(".pdp-qty span").textContent).toBe("3");

    await user.click(screen.getByText("أضف للسلة"));
    expect(screen.getByTestId("badges")).toHaveTextContent("3/0");
  });

  it("adds to wishlist", async () => {
    const user = userEvent.setup();
    render(
      <ShopProvider>
        <ProductDetail product={product} />
        <Badge />
      </ShopProvider>
    );
    await user.click(screen.getByLabelText("أضف للمفضلة"));
    expect(screen.getByTestId("badges")).toHaveTextContent("0/1");
  });

  it("shows the shipping and returns accordions", async () => {
    const user = userEvent.setup();
    wrap(<ProductDetail product={product} />);
    const accordions = document.querySelectorAll(".accordion .acc-item");
    expect(accordions.length).toBeGreaterThanOrEqual(2);
    await user.click(accordions[1].querySelector(".acc-head"));
    expect(document.querySelectorAll(".accordion .acc-item")[1].className).toContain(
      "open"
    );
    expect(document.querySelectorAll(".accordion .acc-item")[0].className).not.toContain(
      "open"
    );
  });
});

describe("Newsletter", () => {
  it("rejects an email without a domain suffix", async () => {
    const user = userEvent.setup();
    render(
      <ShopProvider>
        <Newsletter />
        <Toast />
      </ShopProvider>
    );
    await user.type(screen.getByLabelText("البريد الإلكتروني"), "menna@example");
    await user.click(screen.getByText("اشتركي"));
    await waitFor(() =>
      expect(document.querySelector(".toast")).toHaveTextContent(/بريد إلكتروني صحيح/)
    );
  });

  it("accepts a valid email and clears the field", async () => {
    const user = userEvent.setup();
    render(
      <ShopProvider>
        <Newsletter />
        <Toast />
      </ShopProvider>
    );
    const input = screen.getByLabelText("البريد الإلكتروني");
    await user.type(input, "menna@example.com");
    await user.click(screen.getByText("اشتركي"));
    await waitFor(() =>
      expect(document.querySelector(".toast")).toHaveTextContent(/تم الاشتراك/)
    );
    expect(input.value).toBe("");
  });
});

describe("Faq", () => {
  it("opens the first question and toggles between items", async () => {
    const user = userEvent.setup();
    render(<Faq items={FAQ} />);

    const items = document.querySelectorAll(".faq-item");
    expect(items).toHaveLength(FAQ.length);
    expect(items[0].className).toContain("open");

    await user.click(within(items[1]).getByRole("button"));
    expect(document.querySelectorAll(".faq-item")[1].className).toContain("open");
    expect(document.querySelectorAll(".faq-item")[0].className).not.toContain("open");
  });
});
