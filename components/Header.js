"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import Logo from "./Logo";
import { useShop } from "./ShopProvider";
import { CURRENCIES } from "@/lib/utils";
import { CATEGORIES } from "@/lib/data";
import {
  BagIcon,
  HeartIcon,
  SearchIcon,
  UserIcon,
  HelpIcon,
  GlobeIcon,
  ChevronDown,
  MenuIcon,
  CloseIcon,
  TruckIcon,
  CardIcon,
  RefreshIcon,
  TagIcon,
} from "./Icons";

const NAV = [
  { href: "/", label: "الرئيسية" },
  { href: "/brands", label: "جميع المتاجر" },
  { href: "/category/women", label: "شنط نسائية" },
  { href: "/category/men", label: "شنط رجالية" },
  { href: "/category/travel", label: "شنط سفر" },
  { href: "/category/evening", label: "شنط سواريه" },
  { href: "/offers", label: "عروض خاصة", sale: true },
];

function Dropdown({ label, icon, children, align = "start" }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const onClick = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  return (
    <div ref={ref} style={{ position: "relative" }}>
      <button
        type="button"
        className="header-link"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-label={label || "حسابي"}
      >
        {icon}
        {label}
        {label ? <ChevronDown size={13} /> : null}
      </button>
      {open && (
        <div
          style={{
            position: "absolute",
            top: "calc(100% + 8px)",
            [align === "start" ? "insetInlineStart" : "insetInlineEnd"]: 0,
            zIndex: 120,
            minWidth: 168,
            background: "#fdf8f5",
            color: "#332126",
            borderRadius: 12,
            boxShadow: "0 18px 40px rgba(15,7,11,.35)",
            padding: 6,
            overflow: "hidden",
          }}
          onClick={() => setOpen(false)}
        >
          {children}
        </div>
      )}
    </div>
  );
}

const menuItem = (active) => ({
  display: "block",
  padding: "9px 12px",
  borderRadius: 8,
  fontSize: 13,
  fontWeight: active ? 800 : 600,
  color: active ? "#8e4055" : "#4a2f3a",
  background: active ? "#f7e7e4" : "transparent",
  whiteSpace: "nowrap",
});

export default function Header() {
  const pathname = usePathname();
  const {
    cartCount,
    wishlist,
    currency,
    setCurrency,
    setCartOpen,
    setSearchOpen,
    setMenuOpen,
    menuOpen,
  } = useShop();
  const isActive = (href) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  return (
    <>
    <header className="site-header">
      <div className="announce">
        <div className="container announce-inner">
          <span className="announce-item">
            <TruckIcon size={17} />
            شحن سريع لكل أنحاء مصر
          </span>
          <span className="announce-sep" />
          <span className="announce-item">
            <CardIcon size={17} />
            دفع عند الاستلام
          </span>
          <span className="announce-sep" />
          <span className="announce-item">
            <RefreshIcon size={17} />
            استبدال واسترجاع خلال 14 يوم
          </span>
        </div>
      </div>

      <div className="container">
        <div className="header-top">
          <div className="header-links">
            <Dropdown label="" icon={<UserIcon size={19} />} align="start">
              <Link href="/track" style={menuItem(false)}>
                تتبع طلباتي
              </Link>
              <Link href="/wishlist" style={menuItem(false)}>
                قائمة المفضلة
              </Link>
              <Link href="/help" style={menuItem(false)}>
                الدعم والمساعدة
              </Link>
            </Dropdown>
            <Link href="/help">
              <HelpIcon size={17} />
              مساعدة
            </Link>
            <span className="sep" />
            <Link href="/track">تتبع الطلب</Link>
          </div>

          <Logo />

          <div className="header-meta">
            <Dropdown label="العربية" icon={<GlobeIcon size={17} />}>
              <span style={menuItem(true)}>العربية</span>
              <span style={{ ...menuItem(false), opacity: 0.5 }}>
                English — قريبًا
              </span>
            </Dropdown>
            <span className="sep" style={{ width: 1, height: 14, background: "rgba(255,255,255,.18)" }} />
            <Dropdown label={`${currency} ${CURRENCIES[currency].symbol}`}>
              {Object.values(CURRENCIES).map((c) => (
                <button
                  key={c.code}
                  type="button"
                  onClick={() => setCurrency(c.code)}
                  style={{ ...menuItem(c.code === currency), width: "100%", textAlign: "start" }}
                >
                  {c.code} — {c.label}
                </button>
              ))}
            </Dropdown>
          </div>
        </div>

        <div className="header-nav">
          <nav className="main-nav" aria-label="القائمة الرئيسية">
            {NAV.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={`nav-link${isActive(item.href) ? " active" : ""}${
                  item.sale ? " sale" : ""
                }`}
              >
                {item.sale && <TagIcon size={15} />}
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="nav-actions">
            <button
              type="button"
              className="icon-btn"
              aria-label="بحث"
              onClick={() => setSearchOpen(true)}
            >
              <SearchIcon size={22} />
            </button>
            <Link href="/wishlist" className="icon-btn" aria-label="المفضلة">
              <HeartIcon size={22} />
              {wishlist.length > 0 && (
                <span className="badge-count">{wishlist.length}</span>
              )}
            </Link>
            <button
              type="button"
              className="icon-btn"
              aria-label="السلة"
              onClick={() => setCartOpen(true)}
            >
              <BagIcon size={22} />
              {cartCount > 0 && (
                <span className="badge-count">{cartCount}</span>
              )}
            </button>
            <button
              type="button"
              className="icon-btn mobile-only"
              aria-label="القائمة"
              onClick={() => setMenuOpen(true)}
            >
              <MenuIcon size={22} />
            </button>
          </div>
        </div>
      </div>

      </header>

      {menuOpen && (
        <>
          <div className="overlay" onClick={() => setMenuOpen(false)} />
          <div className="mobile-menu">
            <div className="mm-head">
              <Logo small />
              <button
                type="button"
                className="icon-btn"
                onClick={() => setMenuOpen(false)}
                aria-label="إغلاق"
              >
                <CloseIcon size={20} />
              </button>
            </div>
            {NAV.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMenuOpen(false)}
              >
                {item.label}
              </Link>
            ))}
            <div
              style={{
                marginTop: 16,
                paddingTop: 14,
                borderTop: "1px solid rgba(255,255,255,.08)",
                display: "flex",
                flexWrap: "wrap",
                gap: 8,
              }}
            >
              {CATEGORIES.filter(
                (c) => !["women", "men", "travel", "evening"].includes(c.slug)
              ).map((c) => (
                <Link
                  key={c.slug}
                  href={`/category/${c.slug}`}
                  onClick={() => setMenuOpen(false)}
                  style={{
                    border: "1px solid rgba(255,255,255,.14)",
                    borderRadius: 999,
                    padding: "7px 14px",
                    fontSize: 12.5,
                    fontWeight: 600,
                  }}
                >
                  {c.name}
                </Link>
              ))}
            </div>
            <div style={{ marginTop: 20, display: "flex", gap: 8 }}>
              {Object.values(CURRENCIES).map((c) => (
                <button
                  key={c.code}
                  type="button"
                  onClick={() => setCurrency(c.code)}
                  className={`pill-tab${currency === c.code ? " active" : ""}`}
                  style={{ padding: "6px 12px", fontSize: 12 }}
                >
                  {c.code}
                </button>
              ))}
            </div>
          </div>
        </>
      )}
    </>
  );
}
