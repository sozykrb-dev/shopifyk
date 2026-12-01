"use client";

import React from "react";
import Link from "next/link";
import { useShop } from "@/components/ShopProvider";
import ProductCard from "@/components/ProductCard";
import { PRODUCTS, bestSellers } from "@/lib/data";
import { HeartIcon, ArrowLeft } from "@/components/Icons";

export default function WishlistPage() {
  const { wishlist } = useShop();
  const items = PRODUCTS.filter((p) => wishlist.includes(p.slug));
  const suggestions = bestSellers()
    .filter((p) => !wishlist.includes(p.slug))
    .slice(0, 4);

  return (
    <div className="page">
      <div className="container">
        <nav className="breadcrumbs">
          <Link href="/">الرئيسية</Link>
          <span>/</span>
          <span className="current">المفضلة</span>
        </nav>

        <div className="page-title-bar">
          <div>
            <h1>قائمة المفضلة</h1>
            <p className="sub">{items.length} شنطة محفوظة</p>
          </div>
        </div>

        {items.length === 0 ? (
          <div className="no-results" style={{ padding: "80px 20px" }}>
            <span
              style={{
                width: 76,
                height: 76,
                borderRadius: "50%",
                display: "grid",
                placeItems: "center",
                background: "rgba(255,255,255,.07)",
                margin: "0 auto 16px",
                color: "var(--rose-300)",
              }}
            >
              <HeartIcon size={32} />
            </span>
            <h3>المفضلة فاضية</h3>
            <p>دوسي على القلب في أي شنطة عشان تحفظيها هنا وترجعي لها بعدين.</p>
            <Link href="/category/women" className="btn btn-primary" style={{ marginTop: 16 }}>
              اكتشفي الشنط
              <ArrowLeft size={17} />
            </Link>
          </div>
        ) : (
          <div className="wishlist-grid">
            {items.map((p) => (
              <ProductCard key={p.slug} product={p} />
            ))}
          </div>
        )}

        {items.length > 0 && suggestions.length > 0 && (
          <section className="section">
            <div className="section-head">
              <span className="line right" />
              <h2>ممكن تحبي دي كمان</h2>
              <span className="line" />
            </div>
            <div className="product-grid">
              {suggestions.map((p) => (
                <ProductCard key={p.slug} product={p} />
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
