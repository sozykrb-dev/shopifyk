"use client";

import React from "react";
import Link from "next/link";
import { useShop } from "./ShopProvider";
import { formatPrice } from "@/lib/utils";
import {
  CloseIcon,
  BagIcon,
  PlusIcon,
  MinusIcon,
  TrashIcon,
  ArrowLeft,
  TruckIcon,
} from "./Icons";

export default function CartDrawer() {
  const {
    cartOpen,
    setCartOpen,
    cartItems,
    updateQty,
    removeFromCart,
    subtotal,
    shipping,
    total,
    currency,
    cartCount,
    freeShippingThreshold,
  } = useShop();

  if (!cartOpen) return null;

  const remaining = Math.max(0, freeShippingThreshold - subtotal);
  const progress = Math.min(100, (subtotal / freeShippingThreshold) * 100);

  return (
    <>
      <div className="overlay" onClick={() => setCartOpen(false)} />
      <aside className="drawer" aria-label="سلة التسوق">
        <div className="drawer-head">
          <h3>
            <BagIcon size={19} />
            سلة التسوق
            <span className="count">({cartCount} قطعة)</span>
          </h3>
          <button
            type="button"
            className="drawer-close"
            onClick={() => setCartOpen(false)}
            aria-label="إغلاق"
          >
            <CloseIcon size={18} />
          </button>
        </div>

        {cartItems.length === 0 ? (
          <>
            <div className="empty-state">
              <span className="emoji">
                <BagIcon size={32} />
              </span>
              <strong style={{ fontSize: 16, color: "#332126" }}>
                السلة فاضية
              </strong>
              <span style={{ fontSize: 13.5 }}>
                اكتشفي أحدث الشنط من متاجرنا الموثقة وابدئي التسوق.
              </span>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => setCartOpen(false)}
                style={{ marginTop: 6 }}
              >
                تسوق الآن
              </button>
            </div>
          </>
        ) : (
          <>
            <div className="drawer-body">
              {cartItems.map((item) => (
                <div
                  key={`${item.slug}-${item.color}`}
                  className="cart-item"
                >
                  <Link href={`/product/${item.slug}`} onClick={() => setCartOpen(false)}>
                    <img src={item.product.image} alt={item.product.name} />
                  </Link>
                  <div>
                    <Link
                      href={`/product/${item.slug}`}
                      onClick={() => setCartOpen(false)}
                      className="ci-name"
                    >
                      {item.product.name}
                    </Link>
                    <div className="ci-meta">اللون: {item.color}</div>
                    <div className="ci-bottom">
                      <div className="qty">
                        <button
                          type="button"
                          onClick={() =>
                            updateQty(item.slug, item.color, item.qty - 1)
                          }
                          aria-label="تقليل"
                        >
                          <MinusIcon size={14} />
                        </button>
                        <span>{item.qty}</span>
                        <button
                          type="button"
                          onClick={() =>
                            updateQty(item.slug, item.color, item.qty + 1)
                          }
                          aria-label="زيادة"
                        >
                          <PlusIcon size={14} />
                        </button>
                      </div>
                      <span className="ci-price">
                        {formatPrice(item.product.price * item.qty, currency)}
                      </span>
                      <button
                        type="button"
                        className="ci-remove"
                        onClick={() => removeFromCart(item.slug, item.color)}
                        aria-label="حذف"
                      >
                        <TrashIcon size={16} />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="drawer-foot">
              <div className="free-ship-note">
                {remaining > 0 ? (
                  <>
                    باقي <strong>{formatPrice(remaining, currency)}</strong>{" "}
                    وتحصلين على شحن مجاني
                  </>
                ) : (
                  <span style={{ color: "#2f7a4f", fontWeight: 700 }}>
                    <TruckIcon size={13} style={{ display: "inline", verticalAlign: "-2px" }} />{" "}
                    مبروك، الشحن مجاني!
                  </span>
                )}
                <div className="ship-progress">
                  <span style={{ width: `${progress}%` }} />
                </div>
              </div>

              <div className="sum-row">
                <span>الإجمالي الفرعي</span>
                <span>{formatPrice(subtotal, currency)}</span>
              </div>
              <div className="sum-row">
                <span>الشحن (تقديري)</span>
                <span>
                  {shipping === 0 ? "مجاني" : formatPrice(shipping, currency)}
                </span>
              </div>
              <div className="sum-row total">
                <span>الإجمالي</span>
                <span>{formatPrice(total, currency)}</span>
              </div>

              <Link
                href="/checkout"
                className="btn btn-primary btn-block"
                style={{ marginTop: 14 }}
                onClick={() => setCartOpen(false)}
              >
                إتمام الطلب
                <ArrowLeft size={18} />
              </Link>
              <Link
                href="/cart"
                className="btn btn-ghost btn-block"
                style={{ marginTop: 8 }}
                onClick={() => setCartOpen(false)}
              >
                عرض السلة
              </Link>
            </div>
          </>
        )}
      </aside>
    </>
  );
}
