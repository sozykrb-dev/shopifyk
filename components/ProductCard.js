"use client";

import React from "react";
import Link from "next/link";
import { useShop } from "./ShopProvider";
import { formatPrice, discountPercent } from "@/lib/utils";
import { getBrand } from "@/lib/data";
import { HeartIcon, StarIcon, BagIcon } from "./Icons";

export default function ProductCard({ product }) {
  const { addToCart, toggleWishlist, isWished, currency } = useShop();
  const brand = getBrand(product.brand);
  const off = discountPercent(product.price, product.oldPrice);
  const wished = isWished(product.slug);

  const badgeClass =
    product.badge === "جديد"
      ? "new"
      : off >= 15
      ? "discount"
      : "";

  return (
    <article className="product-card">
      <div className="pc-media">
        <Link href={`/product/${product.slug}`} aria-label={product.name}>
          <img src={product.image} alt={product.name} loading="lazy" />
        </Link>

        <div className="pc-badges">
          {product.badge && (
            <span className={`pc-badge ${badgeClass}`}>{product.badge}</span>
          )}
          {off > 0 && !product.badge && (
            <span className="pc-badge discount">خصم {off}%</span>
          )}
        </div>

        <button
          type="button"
          className={`pc-wish${wished ? " active" : ""}`}
          aria-label="أضف للمفضلة"
          onClick={() => toggleWishlist(product.slug)}
        >
          <HeartIcon size={17} filled={wished} />
        </button>

        <button
          type="button"
          className="pc-add"
          onClick={() => addToCart(product.slug)}
        >
          <BagIcon size={17} />
          أضف للسلة
        </button>
      </div>

      <div className="pc-body">
        <div className="pc-brand">{brand?.name}</div>
        <Link href={`/product/${product.slug}`}>
          <h3 className="pc-name">{product.name}</h3>
        </Link>

        <div className="pc-rating">
          <StarIcon size={13} filled />
          {product.rating.toFixed(1)}
          <span style={{ opacity: 0.8 }}>({product.reviews})</span>
        </div>

        <div className="pc-colors">
          {product.colors.slice(0, 4).map((c) => (
            <span
              key={c.name}
              className="pc-color-dot"
              style={{ background: c.hex }}
              title={c.name}
            />
          ))}
        </div>

        <div className="pc-price">
          <span className="price-now">{formatPrice(product.price, currency)}</span>
          {product.oldPrice && (
            <span className="price-old">
              {formatPrice(product.oldPrice, currency)}
            </span>
          )}
          {off > 0 && <span className="price-off">-{off}%</span>}
        </div>
      </div>
    </article>
  );
}
