"use client";

import React from "react";
import Link from "next/link";
import { useShop } from "@/components/ShopProvider";
import { formatPrice } from "@/lib/utils";
import { getBrand } from "@/lib/data";
import {
  PlusIcon,
  MinusIcon,
  TrashIcon,
  BagIcon,
  ArrowLeft,
  TruckIcon,
} from "@/components/Icons";

export default function CartPage() {
  const {
    cartItems,
    updateQty,
    removeFromCart,
    subtotal,
    shipping,
    total,
    currency,
    freeShippingThreshold,
  } = useShop();

  const remaining = Math.max(0, freeShippingThreshold - subtotal);

  return (
    <div className="page">
      <div className="container">
        <nav className="breadcrumbs">
          <Link href="/">الرئيسية</Link>
          <span>/</span>
          <span className="current">سلة التسوق</span>
        </nav>

        <div className="page-title-bar">
          <div>
            <h1>سلة التسوق</h1>
            <p className="sub">{cartItems.length} منتج في السلة</p>
          </div>
        </div>

        {cartItems.length === 0 ? (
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
              <BagIcon size={32} />
            </span>
            <h3>السلة فاضية لسه</h3>
            <p>ابدئي التسوق من متاجر ماريمة الموثقة واكتشفي أحدث الشنط.</p>
            <Link href="/category/women" className="btn btn-primary" style={{ marginTop: 16 }}>
              تسوق الآن
              <ArrowLeft size={17} />
            </Link>
          </div>
        ) : (
          <div className="cart-layout">
            <div className="panel">
              <h3>منتجات السلة</h3>
              {cartItems.map((item) => (
                <div className="cart-table-row" key={`${item.slug}-${item.color}`}>
                  <Link href={`/product/${item.slug}`}>
                    <img src={item.product.image} alt={item.product.name} />
                  </Link>
                  <div>
                    <Link href={`/product/${item.slug}`} className="cart-line-name">
                      {item.product.name}
                    </Link>
                    <div className="cart-line-meta">
                      {getBrand(item.product.brand)?.name} · اللون: {item.color}
                    </div>
                    <div className="cart-line-actions">
                      <div className="qty dark">
                        <button
                          type="button"
                          onClick={() => updateQty(item.slug, item.color, item.qty - 1)}
                          aria-label="تقليل"
                        >
                          <MinusIcon size={14} />
                        </button>
                        <span>{item.qty}</span>
                        <button
                          type="button"
                          onClick={() => updateQty(item.slug, item.color, item.qty + 1)}
                          aria-label="زيادة"
                        >
                          <PlusIcon size={14} />
                        </button>
                      </div>
                      <button
                        type="button"
                        className="chip"
                        onClick={() => removeFromCart(item.slug, item.color)}
                      >
                        <TrashIcon size={14} />
                        حذف
                      </button>
                    </div>
                  </div>
                  <div className="cart-line-price">
                    {formatPrice(item.product.price * item.qty, currency)}
                    <span className="unit">
                      {formatPrice(item.product.price, currency)} للقطعة
                    </span>
                  </div>
                </div>
              ))}

              <Link
                href="/category/women"
                className="btn btn-ghost btn-sm"
                style={{ marginTop: 18 }}
              >
                متابعة التسوق
                <ArrowLeft size={16} />
              </Link>
            </div>

            <aside className="summary-box">
              <h3>ملخص الطلب</h3>

              <div
                style={{
                  padding: "10px 12px",
                  borderRadius: 10,
                  background: "rgba(143,211,166,.1)",
                  border: "1px solid rgba(143,211,166,.25)",
                  color: "#b9ecca",
                  fontSize: 12.5,
                  marginBottom: 14,
                  display: "flex",
                  alignItems: "center",
                  gap: 8,
                }}
              >
                <TruckIcon size={16} />
                {remaining > 0
                  ? `باقي ${formatPrice(remaining, currency)} للشحن المجاني`
                  : "شحن مجاني على طلبك 🎉"}
              </div>

              <div className="sb-row">
                <span>الإجمالي الفرعي</span>
                <strong>{formatPrice(subtotal, currency)}</strong>
              </div>
              <div className="sb-row">
                <span>الشحن</span>
                <strong>{shipping === 0 ? "مجاني" : formatPrice(shipping, currency)}</strong>
              </div>
              <div className="sb-row">
                <span>خصم</span>
                <strong>—</strong>
              </div>

              <div className="sb-total">
                <span>الإجمالي</span>
                <span>{formatPrice(total, currency)}</span>
              </div>

              <Link
                href="/checkout"
                className="btn btn-primary btn-block btn-lg"
                style={{ marginTop: 18 }}
              >
                إتمام الطلب
                <ArrowLeft size={18} />
              </Link>

              <div style={{ fontSize: 11.5, color: "var(--muted)", textAlign: "center", marginTop: 12 }}>
                دفع آمن · دفع عند الاستلام متاح
              </div>
            </aside>
          </div>
        )}
      </div>
    </div>
  );
}
