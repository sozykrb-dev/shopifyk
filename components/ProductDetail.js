"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useShop } from "./ShopProvider";
import { getBrand, getCategory } from "@/lib/data";
import { formatPrice, discountPercent } from "@/lib/utils";
import {
  StarIcon,
  HeartIcon,
  BagIcon,
  PlusIcon,
  MinusIcon,
  ChevronDown,
  CheckIcon,
  TruckIcon,
  RefreshIcon,
  ShieldIcon,
} from "./Icons";

export default function ProductDetail({ product }) {
  const { addToCart, toggleWishlist, isWished, currency } = useShop();
  const [color, setColor] = useState(product.colors[0].name);
  const [qty, setQty] = useState(1);
  const [activeImg, setActiveImg] = useState(0);
  const [openAcc, setOpenAcc] = useState("details");

  const brand = getBrand(product.brand);
  const category = getCategory(product.category);
  const off = discountPercent(product.price, product.oldPrice);
  const gallery = [product.image, category?.image].filter(Boolean);
  const wished = isWished(product.slug);

  const accordions = [
    {
      key: "details",
      title: "تفاصيل المنتج",
      body: (
        <ul>
          {product.details.map((d) => (
            <li key={d}>{d}</li>
          ))}
        </ul>
      ),
    },
    {
      key: "shipping",
      title: "الشحن والتوصيل",
      body: (
        <div>
          <p>
            التوصيل في القاهرة والجيزة خلال ٢٤–٤٨ ساعة، وباقي المحافظات من ٢
            إلى ٤ أيام عمل. الشحن مجاني للطلبات فوق ١٥٠٠ ج.م، وغير كده بيبدأ
            من ٥٠ ج.م حسب المحافظة.
          </p>
        </div>
      ),
    },
    {
      key: "returns",
      title: "الاستبدال والاسترجاع",
      body: (
        <div>
          <p>
            عندك ١٤ يوم من تاريخ الاستلام للاستبدال أو الاسترجاع، بشرط إن الشنطة
            تكون بحالتها الأصلية مع الكارتونة والفاتورة.
          </p>
        </div>
      ),
    },
  ];

  return (
    <div className="container">
      <nav className="breadcrumbs" aria-label="مسار التنقل">
        <Link href="/">الرئيسية</Link>
        <span>/</span>
        <Link href={`/category/${category?.slug}`}>{category?.name}</Link>
        <span>/</span>
        <span className="current">{product.name}</span>
      </nav>

      <div className="pdp">
        <div className="pdp-gallery">
          <div className="pdp-main-img">
            <img src={gallery[activeImg]} alt={product.name} />
          </div>
          {gallery.length > 1 && (
            <div className="pdp-thumbs">
              {gallery.map((src, i) => (
                <button
                  key={src}
                  type="button"
                  className={`pdp-thumb${i === activeImg ? " active" : ""}`}
                  onClick={() => setActiveImg(i)}
                  aria-label={`صورة ${i + 1}`}
                >
                  <img src={src} alt="" />
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="pdp-info">
          <div className="pdp-brand-line">
            <Link href={`/brand/${brand.slug}`}>{brand.name}</Link>
            <span className="verified">
              <CheckIcon size={11} /> متجر موثق
            </span>
          </div>

          <h1 className="pdp-title">{product.name}</h1>

          <div className="pdp-rating">
            <span className="stars">
              {Array.from({ length: 5 }).map((_, i) => (
                <StarIcon
                  key={i}
                  size={14}
                  filled={i < Math.round(product.rating)}
                />
              ))}
            </span>
            <strong style={{ color: "#fff" }}>{product.rating.toFixed(1)}</strong>
            <span>· {product.reviews} تقييم</span>
            <span>· تم بيع +{product.reviews * 4} قطعة</span>
          </div>

          <div className="pdp-price-row">
            <span className="pdp-price">{formatPrice(product.price, currency)}</span>
            {product.oldPrice && (
              <span className="pdp-old">{formatPrice(product.oldPrice, currency)}</span>
            )}
            {off > 0 && <span className="pdp-off">وفري {off}%</span>}
          </div>

          <p className="pdp-desc">{product.desc}</p>

          <div className="stock-line">
            <span className="stock-dot" />
            متوفر — باقي {product.stock} قطع فقط في مخزن {brand.name}
          </div>

          <div className="opt-block">
            <div className="opt-label">
              <span>اللون</span>
              <span className="val">{color}</span>
            </div>
            <div className="color-row">
              {product.colors.map((c) => (
                <button
                  key={c.name}
                  type="button"
                  className={`color-swatch${color === c.name ? " active" : ""}`}
                  style={{ background: c.hex }}
                  onClick={() => setColor(c.name)}
                  aria-label={c.name}
                  title={c.name}
                />
              ))}
            </div>
          </div>

          <div className="pdp-actions">
            <div className="pdp-qty">
              <button
                type="button"
                onClick={() => setQty((q) => Math.max(1, q - 1))}
                aria-label="تقليل"
              >
                <MinusIcon size={16} />
              </button>
              <span>{qty}</span>
              <button
                type="button"
                onClick={() => setQty((q) => Math.min(10, q + 1))}
                aria-label="زيادة"
              >
                <PlusIcon size={16} />
              </button>
            </div>

            <button
              type="button"
              className="pdp-add"
              onClick={() => addToCart(product.slug, color, qty)}
            >
              <BagIcon size={19} />
              أضف للسلة
            </button>

            <button
              type="button"
              className={`pdp-wish${wished ? " active" : ""}`}
              onClick={() => toggleWishlist(product.slug)}
              aria-label="أضف للمفضلة"
            >
              <HeartIcon size={20} filled={wished} />
            </button>
          </div>

          <div className="pdp-meta">
            <div>
              <TruckIcon size={18} />
              شحن سريع خلال ٢٤–٤٨ ساعة
            </div>
            <div>
              <RefreshIcon size={18} />
              استبدال مجاني خلال ١٤ يوم
            </div>
            <div>
              <ShieldIcon size={18} />
              دفع آمن عند الاستلام
            </div>
          </div>

          <div className="accordion">
            {accordions.map((a) => (
              <div
                key={a.key}
                className={`acc-item${openAcc === a.key ? " open" : ""}`}
              >
                <button
                  type="button"
                  className="acc-head"
                  onClick={() => setOpenAcc(openAcc === a.key ? null : a.key)}
                >
                  {a.title}
                  <ChevronDown size={18} />
                </button>
                <div className="acc-body">
                  <div className="acc-body-inner">{a.body}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
