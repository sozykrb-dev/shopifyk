"use client";

import React, { useState } from "react";
import Link from "next/link";
import ProductCard from "./ProductCard";
import { ArrowLeft } from "./Icons";
import { useShop } from "./ShopProvider";

const TABS = [
  { key: "best", label: "الأكثر مبيعًا" },
  { key: "new", label: "وصل حديثًا" },
  { key: "sale", label: "أقوى العروض" },
];

export default function HomeTabs() {
  const [tab, setTab] = useState("best");
  const { products: allProducts, bestSellers, newArrivals, onSale } = useShop();

  const products =
    tab === "new"
      ? newArrivals().slice(0, 8)
      : tab === "sale"
      ? onSale()
          .sort((a, b) => b.price / b.oldPrice - a.price / a.oldPrice)
          .slice(0, 8)
      : bestSellers();

  return (
    <section className="section">
      <div className="container">
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 16,
            marginBottom: 26,
            flexWrap: "wrap",
          }}
        >
          <h2 style={{ fontSize: "clamp(22px,2.4vw,30px)", color: "#fff" }}>
            شنط مختارة لك
          </h2>
          <div className="pill-tabs" style={{ marginInlineStart: "auto" }}>
            {TABS.map((t) => (
              <button
                key={t.key}
                type="button"
                className={`pill-tab${tab === t.key ? " active" : ""}`}
                onClick={() => setTab(t.key)}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        <div className="product-grid">
          {products.map((p) => (
            <ProductCard key={p.slug} product={p} />
          ))}
        </div>

        <div style={{ textAlign: "center", marginTop: 30 }}>
          <Link href={tab === "sale" ? "/offers" : "/search?q=شنط"} className="section-link">
            عرض كل الشنط ({allProducts.length})
            <ArrowLeft size={15} />
          </Link>
        </div>
      </div>
    </section>
  );
}
