"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useShop } from "./ShopProvider";
import { formatPrice } from "@/lib/utils";
import { SearchIcon, CloseIcon, ArrowLeft } from "./Icons";

const POPULAR = [
  "شنط سواريه",
  "شنطة كتف",
  "شنط سفر",
  "جلد طبيعي",
  "كويرتد",
  "توت",
];

export default function SearchModal() {
  const { searchOpen, setSearchOpen, currency, searchProducts, categories, getBrand } =
    useShop();
  const [query, setQuery] = useState("");
  const inputRef = useRef(null);
  const router = useRouter();

  useEffect(() => {
    if (searchOpen) {
      setQuery("");
      setTimeout(() => inputRef.current?.focus(), 60);
    }
  }, [searchOpen]);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") setSearchOpen(false);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [setSearchOpen]);

  const results = useMemo(
    () => searchProducts(query).slice(0, 6),
    [query, searchProducts]
  );

  if (!searchOpen) return null;

  const submit = (e) => {
    e.preventDefault();
    if (!query.trim()) return;
    setSearchOpen(false);
    router.push(`/search?q=${encodeURIComponent(query.trim())}`);
  };

  return (
    <div className="search-modal" onClick={() => setSearchOpen(false)}>
      <div className="search-panel" onClick={(e) => e.stopPropagation()}>
        <form className="search-input-wrap" onSubmit={submit}>
          <SearchIcon size={20} />
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="دوري على شنطة، ماركة، أو ستايل..."
            aria-label="بحث"
          />
          <button
            type="button"
            className="drawer-close"
            onClick={() => setSearchOpen(false)}
            aria-label="إغلاق"
          >
            <CloseIcon size={17} />
          </button>
        </form>

        {query.trim() === "" ? (
          <>
            <div className="search-hint">الأكثر بحثًا</div>
            <div className="search-tags">
              {POPULAR.map((tag) => (
                <button
                  key={tag}
                  type="button"
                  className="search-tag"
                  onClick={() => setQuery(tag)}
                >
                  {tag}
                </button>
              ))}
            </div>
            <div className="search-hint">تسوقي حسب الفئة</div>
            <div className="search-tags" style={{ paddingBottom: 22 }}>
              {categories.slice(0, 6).map((c) => (
                <Link
                  key={c.slug}
                  href={`/category/${c.slug}`}
                  className="search-tag"
                  onClick={() => setSearchOpen(false)}
                >
                  {c.name}
                </Link>
              ))}
            </div>
          </>
        ) : results.length === 0 ? (
          <div style={{ padding: "26px 22px 30px", color: "#8a6a73", fontSize: 14 }}>
            مفيش نتائج لـ «{query}» — جربي كلمة تانية زي «سواريه» أو «كتف».
          </div>
        ) : (
          <div className="search-results">
            {results.map((p) => (
              <Link
                key={p.slug}
                href={`/product/${p.slug}`}
                className="search-result"
                onClick={() => setSearchOpen(false)}
              >
                <img src={p.image} alt={p.name} />
                <div style={{ minWidth: 0 }}>
                  <div className="nm">{p.name}</div>
                  <div className="mt">
                    {getBrand(p.brand)?.name} · {formatPrice(p.price, currency)}
                  </div>
                </div>
                <ArrowLeft size={17} style={{ marginInlineStart: "auto", color: "#b58a95" }} />
              </Link>
            ))}
            <button
              type="button"
              className="btn btn-ghost btn-block btn-sm"
              style={{ marginTop: 10 }}
              onClick={submit}
            >
              عرض كل النتائج
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
