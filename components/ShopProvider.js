"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { PRODUCTS, FREE_SHIPPING_THRESHOLD, GOVERNORATES } from "@/lib/data";

const ShopContext = createContext(null);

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

export function ShopProvider({ children }) {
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

  const addToCart = useCallback(
    (slug, color, qty = 1, silent = false) => {
      const product = PRODUCTS.find((p) => p.slug === slug);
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
    [showToast]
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
          const product = PRODUCTS.find((p) => p.slug === item.slug);
          return product ? { ...item, product } : null;
        })
        .filter(Boolean),
    [cart]
  );

  const subtotal = useMemo(
    () => cartItems.reduce((sum, i) => sum + i.product.price * i.qty, 0),
    [cartItems]
  );

  const cartCount = useMemo(
    () => cart.reduce((sum, i) => sum + i.qty, 0),
    [cart]
  );

  const shippingFor = useCallback((governorate) => {
    const found = GOVERNORATES.find((g) => g.name === governorate);
    return found ? found.fee : 60;
  }, []);

  const shipping = subtotal >= FREE_SHIPPING_THRESHOLD || subtotal === 0
    ? 0
    : 60;

  const total = subtotal + shipping;

  const placeOrder = useCallback(
    (customer, totals = {}) => {
      const orderNumber = "MRY-" + Math.floor(100000 + Math.random() * 899999);
      const order = {
        number: orderNumber,
        date: new Date().toISOString(),
        customer,
        items: cart.map((item) => {
          const p = PRODUCTS.find((x) => x.slug === item.slug);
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
      return order;
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [cart, clearCart, subtotal, shipping, total]
  );


  const value = {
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
    freeShippingThreshold: FREE_SHIPPING_THRESHOLD,
  };

  return <ShopContext.Provider value={value}>{children}</ShopContext.Provider>;
}

export function useShop() {
  const ctx = useContext(ShopContext);
  if (!ctx) throw new Error("useShop must be used inside ShopProvider");
  return ctx;
}
