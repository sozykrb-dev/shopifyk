"use client";

import React, { useMemo, useState } from "react";
import ProductCard from "./ProductCard";
import { getBrand, ALL_COLORS } from "@/lib/data";
import { formatPrice } from "@/lib/utils";
import { useShop } from "./ShopProvider";
import { FilterIcon, CloseIcon, CheckIcon } from "./Icons";

const SORTS = [
  { key: "featured", label: "الأنسب" },
  { key: "newest", label: "الأحدث" },
  { key: "price-asc", label: "الأرخص أولًا" },
  { key: "price-desc", label: "الأغلى أولًا" },
  { key: "rating", label: "الأعلى تقييمًا" },
];

export default function Listing({ products, emptyText = "مفيش نتائج مطابقة" }) {
  const { currency } = useShop();
  const [brands, setBrands] = useState([]);
  const [colors, setColors] = useState([]);
  const [maxPrice, setMaxPrice] = useState("");
  const [sort, setSort] = useState("featured");
  const [filtersOpen, setFiltersOpen] = useState(false);

  const brandOptions = useMemo(() => {
    const map = new Map();
    products.forEach((p) => {
      const b = getBrand(p.brand);
      if (b) map.set(b.slug, { ...b, count: (map.get(b.slug)?.count || 0) + 1 });
    });
    return [...map.values()];
  }, [products]);

  const colorOptions = useMemo(() => {
    const names = new Set(products.flatMap((p) => p.colors.map((c) => c.name)));
    return ALL_COLORS.filter((c) => names.has(c.name));
  }, [products]);

  const toggle = (arr, setArr, value) =>
    setArr(arr.includes(value) ? arr.filter((v) => v !== value) : [...arr, value]);

  const filtered = useMemo(() => {
    let list = products.filter((p) => {
      if (brands.length && !brands.includes(p.brand)) return false;
      if (maxPrice && p.price > Number(maxPrice)) return false;
      if (colors.length) {
        const has = p.colors.some((c) =>
          colors.some((name) => c.name.includes(name) || name.includes(c.name))
        );
        if (!has) return false;
      }
      return true;
    });

    switch (sort) {
      case "price-asc":
        list = [...list].sort((a, b) => a.price - b.price);
        break;
      case "price-desc":
        list = [...list].sort((a, b) => b.price - a.price);
        break;
      case "rating":
        list = [...list].sort((a, b) => b.rating - a.rating);
        break;
      case "newest":
        list = [...list].sort((a, b) => b.created - a.created);
        break;
      default:
        break;
    }
    return list;
  }, [products, brands, colors, maxPrice, sort]);

  const activeCount = brands.length + colors.length + (maxPrice ? 1 : 0);

  const clearAll = () => {
    setBrands([]);
    setColors([]);
    setMaxPrice("");
  };

  const filterPanel = (
    <>
      <div className="filter-card">
        <h4>
          المتاجر
          {brands.length > 0 && <span style={{ color: "var(--rose-300)" }}>{brands.length}</span>}
        </h4>
        <div className="filter-list">
          {brandOptions.map((b) => (
            <button
              key={b.slug}
              type="button"
              className={`filter-opt${brands.includes(b.slug) ? " active" : ""}`}
              onClick={() => toggle(brands, setBrands, b.slug)}
            >
              <span className="tick">
                {brands.includes(b.slug) && <CheckIcon size={11} />}
              </span>
              {b.name}
              <span className="cnt">{b.count}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="filter-card">
        <h4>اللون</h4>
        <div className="swatch-row">
          {colorOptions.map((c) => (
            <button
              key={c.name}
              type="button"
              className={`swatch${colors.includes(c.name) ? " active" : ""}`}
              style={{ background: c.hex }}
              onClick={() => toggle(colors, setColors, c.name)}
              title={c.name}
              aria-label={c.name}
            />
          ))}
        </div>
      </div>

      <div className="filter-card">
        <h4>السعر حتى ({currency})</h4>
        <div className="price-inputs">
          <input
            type="number"
            placeholder="مثال: 2500"
            value={maxPrice}
            onChange={(e) => setMaxPrice(e.target.value)}
            min="0"
          />
        </div>
        <div style={{ display:"flex", gap: 6, marginTop: 10, flexWrap: "wrap" }}>
          {[1500, 2500, 4000].map((v) => (
            <button
              key={v}
              type="button"
              className="pill-tab"
              style={{ padding: "5px 11px", fontSize: 11.5 }}
              onClick={() => setMaxPrice(String(v))}
            >
              أقل من {formatPrice(v, currency)}
            </button>
          ))}
        </div>
      </div>

      {activeCount > 0 && (
        <button type="button" className="btn btn-ghost btn-block btn-sm" onClick={clearAll}>
          مسح كل الفلاتر ({activeCount})
        </button>
      )}
    </>
  );

  return (
    <div className="listing">
      <aside className={`filters${filtersOpen ? " open" : ""}`}>
        <div className="mobile-only" style={{ justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
          <strong style={{ color: "#fff", fontSize: 15 }}>الفلاتر</strong>
          <button type="button" className="icon-btn" onClick={() => setFiltersOpen(false)} aria-label="إغلاق">
            <CloseIcon size={20} />
          </button>
        </div>
        {filterPanel}
      </aside>

      <div>
        <div className="listing-toolbar">
          <button
            type="button"
            className="pill-tab filter-toggle"
            onClick={() => setFiltersOpen(true)}
          >
            <FilterIcon size={16} />
            الفلاتر {activeCount > 0 ? `(${activeCount})` : ""}
          </button>
          <span style={{ fontSize: 13, color: "var(--muted)" }}>
            {filtered.length} منتج
          </span>
          <select
            className="sort-select"
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            aria-label="ترتيب"
          >
            {SORTS.map((s) => (
              <option key={s.key} value={s.key}>
                {s.label}
              </option>
            ))}
          </select>
        </div>

        {activeCount > 0 && (
          <div className="chips-row">
            {brands.map((b) => (
              <span key={b} className="chip">
                {getBrand(b)?.name}
                <button type="button" onClick={() => toggle(brands, setBrands, b)} aria-label="إزالة">
                  <CloseIcon size={12} />
                </button>
              </span>
            ))}
            {colors.map((c) => (
              <span key={c} className="chip">
                {c}
                <button type="button" onClick={() => toggle(colors, setColors, c)} aria-label="إزالة">
                  <CloseIcon size={12} />
                </button>
              </span>
            ))}
            {maxPrice && (
              <span className="chip">
                حتى {formatPrice(Number(maxPrice), currency)}
                <button type="button" onClick={() => setMaxPrice("")} aria-label="إزالة">
                  <CloseIcon size={12} />
                </button>
              </span>
            )}
          </div>
        )}

        {filtered.length === 0 ? (
          <div className="no-results">
            <h3>{emptyText}</h3>
            <p>جربي تشيلي بعض الفلاتر أو تدوري بكلمة تانية.</p>
            {activeCount > 0 && (
              <button type="button" className="btn btn-primary btn-sm" style={{ marginTop: 14 }} onClick={clearAll}>
                مسح الفلاتر
              </button>
            )}
          </div>
        ) : (
          <div className="product-grid">
            {filtered.map((p) => (
              <ProductCard key={p.slug} product={p} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
