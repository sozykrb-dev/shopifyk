"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import {
  PRODUCTS as SEED_PRODUCTS,
  BRANDS as SEED_BRANDS,
  CATEGORIES as SEED_CATEGORIES,
  GOVERNORATES,
  FREE_SHIPPING_THRESHOLD,
  ALL_COLORS,
  BRAND_COLORS,
} from "@/lib/data";

const ShopContext = createContext(null);

const DEFAULT_SETTINGS = {
  freeShipping: FREE_SHIPPING_THRESHOLD,
  shippingFee: 60,
  coupons: [
    { code: "MARYMA20", percent: 20, label: "خصم ٢٠٪" },
    { code: "WELCOME10", percent: 10, label: "خصم ١٠٪" },
  ],
};

const read = (key, fallback) => {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
};

const write = (key, value) => {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {}
};

export function ShopProvider({ children, catalog }) {
  // catalog comes from the server (lib/store.js) so admin edits show up live;
  // the static seed keeps components working in tests and story-like usage
  const products = catalog?.products ?? SEED_PRODUCTS;
  const brands = catalog?.brands ?? SEED_BRANDS;
  const categories = catalog?.categories ?? SEED_CATEGORIES;
  const settings = { ...DEFAULT_SETTINGS, ...(catalog?.settings || {}) };

  const [cart, setCart] = useState([]);
  const [wishlist, setWishlist] = useState([]);
  const [currency, setCurrency] = useState("EGP");
  const [orders, setOrders] = useState([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [toast, setToast] = useState(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setCart(read("maryma:cart", []));
    setWishlist(read("maryma:wishlist", []));
    setCurrency(read("maryma:currency", "EGP"));
    setOrders(read("maryma:orders", []));
    setReady(true);
  }, []);

  useEffect(() => {
    if (ready) write("maryma:cart", cart);
  }, [cart, ready]);
  useEffect(() => {
    if (ready) write("maryma:wishlist", wishlist);
  }, [wishlist, ready]);
  useEffect(() => {
    if (ready) write("maryma:currency", currency);
  }, [currency, ready]);
  useEffect(() => {
    if (ready) write("maryma:orders", orders);
  }, [orders, ready]);

  useEffect(() => {
    document.body.style.overflow =
      cartOpen || searchOpen || menuOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [cartOpen, searchOpen, menuOpen]);

  const showToast = useCallback((message) => {
    setToast({ message, id: Date.now() });
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 2600);
    return () => clearTimeout(t);
  }, [toast]);

  const available = useMemo(
    () => products.filter((p) => p.active !== false),
    [products]
  );

  const getProduct = useCallback(
    (slug) => available.find((p) => p.slug === slug),
    [available]
  );
  const getBrand = useCallback(
    (slug) => brands.find((b) => b.slug === slug),
    [brands]
  );
  const getCategory = useCallback(
    (slug) => categories.find((c) => c.slug === slug),
    [categories]
  );

  const addToCart = useCallback(
    (slug, color, qty = 1, silent = false) => {
      const product = products.find((p) => p.slug === slug);
      if (!product) return;
      const chosenColor = color || (product.colors[0] && product.colors[0].name);
      setCart((prev) => {
        const idx = prev.findIndex(
          (i) => i.slug === slug && i.color === chosenColor
        );
        if (idx > -1) {
          const next = [...prev];
          next[idx] = { ...next[idx], qty: Math.min(next[idx].qty + qty, 10) };
          return next;
        }
        return [...prev, { slug, color: chosenColor, qty }];
      });
      if (!silent) {
        showToast("تمت إضافة الشنطة للسلة");
        setCartOpen(true);
      }
    },
    [showToast, products]
  );

  const updateQty = useCallback((slug, color, qty) => {
    setCart((prev) =>
      prev
        .map((i) =>
          i.slug === slug && i.color === color
            ? { ...i, qty: Math.max(0, Math.min(qty, 10)) }
            : i
        )
        .filter((i) => i.qty > 0)
    );
  }, []);

  const removeFromCart = useCallback((slug, color) => {
    setCart((prev) =>
      prev.filter((i) => !(i.slug === slug && i.color === color))
    );
  }, []);

  const clearCart = useCallback(() => setCart([]), []);

  const toggleWishlist = useCallback(
    (slug) => {
      setWishlist((prev) => {
        const exists = prev.includes(slug);
        showToast(exists ? "تم الحذف من المفضلة" : "تمت الإضافة للمفضلة");
        return exists ? prev.filter((s) => s !== slug) : [...prev, slug];
      });
    },
    [showToast]
  );

  const cartItems = useMemo(
    () =>
      cart
        .map((item) => {
          const product = products.find((p) => p.slug === item.slug);
          return product ? { ...item, product } : null;
        })
        .filter(Boolean),
    [cart, products]
  );

  const subtotal = useMemo(
    () => cartItems.reduce((sum, i) => sum + i.product.price * i.qty, 0),
    [cartItems]
  );

  const cartCount = useMemo(
    () => cart.reduce((sum, i) => sum + i.qty, 0),
    [cart]
  );

  const shippingFor = useCallback(
    (governorate) => {
      const found = GOVERNORATES.find((g) => g.name === governorate);
      return found ? found.fee : settings.shippingFee;
    },
    [settings.shippingFee]
  );

  const shipping =
    subtotal >= settings.freeShipping || subtotal === 0
      ? 0
      : settings.shippingFee;

  const total = subtotal + shipping;

  const placeOrder = useCallback(
    (customer, totals = {}) => {
      const orderNumber = "MRY-" + Math.floor(100000 + Math.random() * 899999);
      const order = {
        number: orderNumber,
        date: new Date().toISOString(),
        customer,
        items: cart.map((item) => {
          const p = products.find((x) => x.slug === item.slug);
          return {
            slug: item.slug,
            name: p?.name,
            image: p?.image,
            brand: p?.brand,
            color: item.color,
            qty: item.qty,
            price: p?.price || 0,
          };
        }),
        subtotal: totals.subtotal ?? subtotal,
        shipping: totals.shipping ?? shipping,
        discount: totals.discount ?? 0,
        total: totals.total ?? total,
        status: "قيد التجهيز",
      };

      setOrders((prev) => [order, ...prev]);
      clearCart();

      // mirror the order to the server so the admin dashboard can see it
      if (typeof window !== "undefined") {
        fetch("/api/orders", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(order),
        }).catch(() => {});
      }

      return order;
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [cart, clearCart, subtotal, shipping, total, products]
  );

  /* catalog helpers so components never import seed data directly */

  const productsByCategory = useCallback(
    (slug) => available.filter((p) => p.category === slug),
    [available]
  );

  const productsByBrand = useCallback(
    (slug) => available.filter((p) => p.brand === slug),
    [available]
  );

  const searchProducts = useCallback(
    (query) => {
      const q = String(query || "").trim().toLowerCase();
      if (!q) return [];
      return available.filter((p) => {
        const brand = brands.find((b) => b.slug === p.brand);
        const cat = categories.find((c) => c.slug === p.category);
        return (
          p.name.toLowerCase().includes(q) ||
          (brand &&
            (brand.name.includes(q) ||
              String(brand.nameEn || "").toLowerCase().includes(q))) ||
          (cat && cat.name.includes(q)) ||
          String(p.desc || "").includes(q)
        );
      });
    },
    [available, brands, categories]
  );

  const bestSellers = useCallback(
    () => [...available].sort((a, b) => b.reviews - a.reviews).slice(0, 8),
    [available]
  );

  const newArrivals = useCallback(
    () => [...available].sort((a, b) => b.created - a.created).slice(0, 8),
    [available]
  );

  const onSale = useCallback(
    () => available.filter((p) => p.oldPrice && p.oldPrice > p.price),
    [available]
  );

  const brandColor = useCallback(
    (slug) => {
      const index = brands.findIndex((b) => b.slug === slug);
      return BRAND_COLORS[(index < 0 ? 0 : index) % BRAND_COLORS.length];
    },
    [brands]
  );

  const findCoupon = useCallback(
    (code) => {
      const clean = String(code || "").trim().toUpperCase();
      const coupon = settings.coupons.find((c) => c.code === clean);
      if (!coupon) return null;
      return {
        code: coupon.code,
        value: coupon.percent / 100,
        label: coupon.label || `خصم ${coupon.percent}٪`,
      };
    },
    [settings.coupons]
  );

  const value = {
    // catalog
    products: available,
    allProducts: products,
    brands,
    categories,
    settings,
    coupons: settings.coupons,
    getProduct,
    getBrand,
    getCategory,
    productsByCategory,
    productsByBrand,
    searchProducts,
    bestSellers,
    newArrivals,
    onSale,
    brandColor,
    findCoupon,
    allColors: ALL_COLORS,
    // cart
    cart,
    cartItems,
    cartCount,
    addToCart,
    updateQty,
    removeFromCart,
    clearCart,
    subtotal,
    shipping,
    total,
    shippingFor,
    wishlist,
    toggleWishlist,
    isWished: (slug) => wishlist.includes(slug),
    currency,
    setCurrency,
    orders,
    placeOrder,
    cartOpen,
    setCartOpen,
    searchOpen,
    setSearchOpen,
    menuOpen,
    setMenuOpen,
    toast,
    showToast,
    freeShippingThreshold: settings.freeShipping,
  };

  return <ShopContext.Provider value={value}>{children}</ShopContext.Provider>;
}

export function useShop() {
  const ctx = useContext(ShopContext);
  if (!ctx) throw new Error("useShop must be used inside ShopProvider");
  return ctx;
}
