"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useShop } from "@/components/ShopProvider";
import { formatPrice } from "@/lib/utils";
import { GOVERNORATES, FREE_SHIPPING_THRESHOLD } from "@/lib/data";
import {
  CardIcon,
  TruckIcon,
  CheckIcon,
  ArrowLeft,
  ShieldIcon,
  BagIcon,
} from "@/components/Icons";

const PAYMENTS = [
  {
    key: "cod",
    title: "الدفع عند الاستلام",
    sub: "ادفعي كاش للمندوب لما الشنطة توصل",
    icon: <TruckIcon size={19} />,
  },
  {
    key: "card",
    title: "بطاقة بنكية / ميزة",
    sub: "فيزا، ماستركارد، ميزة — دفع آمن",
    icon: <CardIcon size={19} />,
  },
  {
    key: "wallet",
    title: "محفظة إلكترونية",
    sub: "فودافون كاش، إنستاباي، أورنج كاش",
    icon: <ShieldIcon size={19} />,
  },
];

export default function CheckoutPage() {
  const { cartItems, subtotal, currency, placeOrder, clearCart } = useShop();
  const [form, setForm] = useState({
    name: "",
    phone: "",
    phone2: "",
    governorate: "القاهرة",
    city: "",
    address: "",
    notes: "",
  });
  const [payment, setPayment] = useState("cod");
  const [errors, setErrors] = useState({});
  const [order, setOrder] = useState(null);
  const [coupon, setCoupon] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState(null);

  const gov = GOVERNORATES.find((g) => g.name === form.governorate);
  const shipping =
    subtotal >= FREE_SHIPPING_THRESHOLD || subtotal === 0 ? 0 : gov ? gov.fee : 60;
  const discount = appliedCoupon ? Math.round(subtotal * appliedCoupon.value) : 0;
  const total = subtotal + shipping - discount;

  const set = (key) => (e) =>
    setForm((f) => ({ ...f, [key]: e.target.value }));

  const applyCoupon = () => {
    const code = coupon.trim().toUpperCase();
    if (code === "MARYMA20") setAppliedCoupon({ code, value: 0.2, label: "خصم ٢٠٪" });
    else if (code === "WELCOME10") setAppliedCoupon({ code, value: 0.1, label: "خصم ١٠٪" });
    else setAppliedCoupon(null);
  };

  const validate = () => {
    const e = {};
    if (form.name.trim().length < 3) e.name = "اكتبي الاسم بالكامل";
    if (!/^0?1[0-2,5]\d{8}$/.test(form.phone.replace(/\s/g, "")))
      e.phone = "رقم موبايل مصري غير صحيح (مثال: 01012345678)";
    if (form.address.trim().length < 8) e.address = "اكتبي العنوان بالتفصيل";
    if (!form.city.trim()) e.city = "اكتبي المدينة / المنطقة";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const submit = (e) => {
    e.preventDefault();
    if (!validate()) return;
    const created = placeOrder({
      ...form,
      payment: PAYMENTS.find((p) => p.key === payment)?.title,
      coupon: appliedCoupon?.code || null,
      shipping,
      discount,
    }, { subtotal, shipping, discount, total });
    setOrder(created);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  if (order) {
    return (
      <div className="page">
        <div className="container">
          <div className="order-success">
            <div className="success-badge">
              <CheckIcon size={36} />
            </div>
            <h1>شكرًا يا {order.customer.name.split(" ")[0]}! طلبك اتسجل 🤍</h1>
            <p>
              بعتنا لك رسالة تأكيد على {order.customer.phone}. فريق ماريمة هيتواصل
              معاك لتأكيد العنوان، والشحنة بتتجهز خلال ٢٤ ساعة.
            </p>

            <div className="order-number">
              رقم الطلب: <strong>{order.number}</strong>
            </div>

            <div className="order-summary-lines">
              {order.items.map((i) => (
                <div className="sb-row" key={`${i.slug}-${i.color}`}>
                  <span>
                    {i.name} × {i.qty} <small style={{ opacity: 0.7 }}>({i.color})</small>
                  </span>
                  <strong>{formatPrice(i.price * i.qty, currency)}</strong>
                </div>
              ))}
              <div className="sb-row">
                <span>الشحن</span>
                <strong>{order.shipping === 0 ? "مجاني" : formatPrice(order.shipping, currency)}</strong>
              </div>
              {order.discount > 0 && (
                <div className="sb-row">
                  <span>خصم {order.customer.coupon}</span>
                  <strong>-{formatPrice(order.discount, currency)}</strong>
                </div>
              )}
              <div className="sb-total">
                <span>الإجمالي</span>
                <span>{formatPrice(order.total, currency)}</span>
              </div>
              <div className="sb-row">
                <span>طريقة الدفع</span>
                <strong>{order.customer.payment}</strong>
              </div>
              <div className="sb-row">
                <span>العنوان</span>
                <strong style={{ maxWidth: "60%", textAlign: "end" }}>
                  {order.customer.address} — {order.customer.city}، {order.customer.governorate}
                </strong>
              </div>
            </div>

            <div style={{ display: "flex", gap: 12, justifyContent: "center", marginTop: 26, flexWrap: "wrap" }}>
              <Link href="/track" className="btn btn-primary">
                تتبع الطلب
                <ArrowLeft size={17} />
              </Link>
              <Link href="/" className="btn btn-ghost">
                مواصلة التسوق
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (cartItems.length === 0) {
    return (
      <div className="page">
        <div className="container">
          <div className="no-results" style={{ padding: "80px 20px", marginTop: 30 }}>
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
            <h3>مفيش حاجة في السلة</h3>
            <p>ضيفي شوية شنط وبعدين كملي الطلب من هنا.</p>
            <Link href="/category/women" className="btn btn-primary" style={{ marginTop: 16 }}>
              تسوق الآن
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const field = (key, label, placeholder, opts = {}) => (
    <div className={`field${opts.full ? " full" : ""}`}>
      <label htmlFor={key}>{label}</label>
      <input
        id={key}
        value={form[key]}
        onChange={set(key)}
        placeholder={placeholder}
        inputMode={opts.inputMode}
        type={opts.type || "text"}
      />
      {errors[key] && <span className="err">{errors[key]}</span>}
    </div>
  );

  return (
    <div className="page">
      <div className="container">
        <nav className="breadcrumbs">
          <Link href="/">الرئيسية</Link>
          <span>/</span>
          <Link href="/cart">السلة</Link>
          <span>/</span>
          <span className="current">إتمام الطلب</span>
        </nav>

        <div className="page-title-bar">
          <div>
            <h1>إتمام الطلب</h1>
            <p className="sub">خطوة واحدة بس وطلبك يوصلك</p>
          </div>
        </div>

        <form className="checkout-grid" onSubmit={submit}>
          <div>
            <div className="panel" style={{ marginBottom: 18 }}>
              <h3>بيانات الشحن</h3>
              <div className="form-grid">
                {field("name", "الاسم بالكامل", "مثال: منة عبد الرحمن", { full: true })}
                {field("phone", "رقم الموبايل", "01012345678", { inputMode: "tel" })}
                {field("phone2", "رقم تاني (اختياري)", "01xxxxxxxxx", { inputMode: "tel" })}
                <div className="field">
                  <label htmlFor="gov">المحافظة</label>
                  <select id="gov" value={form.governorate} onChange={set("governorate")}>
                    {GOVERNORATES.map((g) => (
                      <option key={g.name} value={g.name}>
                        {g.name} — شحن {g.fee} ج.م
                      </option>
                    ))}
                  </select>
                </div>
                {field("city", "المدينة / المنطقة", "مثال: المعادي")}
                {field("address", "العنوان بالتفصيل", "الشارع، رقم العمارة، الدور، علامة مميزة", {
                  full: true,
                })}
                <div className="field full">
                  <label htmlFor="notes">ملاحظات للطلب (اختياري)</label>
                  <textarea
                    id="notes"
                    rows={3}
                    value={form.notes}
                    onChange={set("notes")}
                    placeholder="وقت التوصيل المناسب، تفاصيل إضافية..."
                    style={{ resize: "vertical" }}
                  />
                </div>
              </div>
            </div>

            <div className="panel">
              <h3>طريقة الدفع</h3>
              <div className="pay-methods">
                {PAYMENTS.map((p) => (
                  <button
                    type="button"
                    key={p.key}
                    className={`pay-method${payment === p.key ? " active" : ""}`}
                    onClick={() => setPayment(p.key)}
                  >
                    <span className="radio" />
                    <span>
                      <span className="pm-title">{p.title}</span>
                      <span className="pm-sub" style={{ display: "block" }}>
                        {p.sub}
                      </span>
                    </span>
                    {p.icon}
                  </button>
                ))}
              </div>
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 8,
                  fontSize: 12,
                  color: "var(--muted)",
                  marginTop: 14,
                }}
              >
                <ShieldIcon size={15} />
                بياناتك محمية ومشفرة، ومش بنشاركها مع أي طرف تاني.
              </div>
            </div>
          </div>

          <aside className="summary-box">
            <h3>ملخص الطلب</h3>

            <div style={{ maxHeight: 260, overflowY: "auto", marginBottom: 10 }}>
              {cartItems.map((i) => (
                <div
                  key={`${i.slug}-${i.color}`}
                  style={{ display: "flex", gap: 10, marginBottom: 12, alignItems: "center" }}
                >
                  <img
                    src={i.product.image}
                    alt={i.product.name}
                    style={{
                      width: 52,
                      height: 58,
                      objectFit: "cover",
                      borderRadius: 8,
                      background: "#f3e6e2",
                    }}
                  />
                  <div style={{ minWidth: 0, flex: 1 }}>
                    <div style={{ fontSize: 12.5, fontWeight: 700, color: "#fff", lineHeight: 1.5 }}>
                      {i.product.name}
                    </div>
                    <div style={{ fontSize: 11, color: "var(--muted)" }}>
                      {i.color} × {i.qty}
                    </div>
                  </div>
                  <span style={{ fontSize: 12.5, fontWeight: 700, color: "#fff" }}>
                    {formatPrice(i.product.price * i.qty, currency)}
                  </span>
                </div>
              ))}
            </div>

            <div className="coupon-row">
              <input
                value={coupon}
                onChange={(e) => setCoupon(e.target.value)}
                placeholder="كود خصم (MARYMA20)"
                aria-label="كود الخصم"
              />
              <button type="button" onClick={applyCoupon}>
                تطبيق
              </button>
            </div>
            {appliedCoupon && (
              <div className="coupon-ok">
                ✓ تم تطبيق كود {appliedCoupon.code} — {appliedCoupon.label}
              </div>
            )}

            <div style={{ marginTop: 16 }}>
              <div className="sb-row">
                <span>الإجمالي الفرعي</span>
                <strong>{formatPrice(subtotal, currency)}</strong>
              </div>
              <div className="sb-row">
                <span>الشحن ({form.governorate})</span>
                <strong>{shipping === 0 ? "مجاني" : formatPrice(shipping, currency)}</strong>
              </div>
              {discount > 0 && (
                <div className="sb-row">
                  <span>خصم</span>
                  <strong style={{ color: "#9ee0b4" }}>-{formatPrice(discount, currency)}</strong>
                </div>
              )}
              <div className="sb-total">
                <span>الإجمالي</span>
                <span>{formatPrice(total, currency)}</span>
              </div>
            </div>

            <button type="submit" className="btn btn-primary btn-block btn-lg" style={{ marginTop: 18 }}>
              تأكيد الطلب
              <ArrowLeft size={18} />
            </button>
            <div style={{ fontSize: 11.5, color: "var(--muted)", textAlign: "center", marginTop: 10 }}>
              بالضغط على «تأكيد الطلب» أنت موافق على شروط الاستخدام.
            </div>
          </aside>
        </form>
      </div>
    </div>
  );
}
