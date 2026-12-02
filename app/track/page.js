"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useShop } from "@/components/ShopProvider";
import { formatPrice } from "@/lib/utils";
import { CheckIcon, TruckIcon } from "@/components/Icons";

const STEPS = [
  { key: "placed", title: "تم استلام الطلب", sub: "سجلنا طلبك وبعتنا رسالة تأكيد" },
  { key: "processing", title: "قيد التجهيز", sub: "المتجر بجهز الشنطة والتغليف" },
  { key: "shipped", title: "في الطريق إليك", sub: "الشحنة مع المندوب" },
  { key: "delivered", title: "تم التسليم", sub: "استلمت الطلب" },
];

export default function TrackPage() {
  const { orders, currency } = useShop();
  const [code, setCode] = useState("");
  const [result, setResult] = useState(null);
  const [searched, setSearched] = useState(false);

  const search = async (e) => {
    e.preventDefault();
    const wanted = code.trim().toLowerCase();
    if (!wanted) return;

    // instant answer from this browser, then ask the server (admin-visible orders)
    const local = orders.find((o) => o.number.toLowerCase() === wanted);
    if (local) {
      setResult(local);
      setSearched(true);
      return;
    }

    try {
      const res = await fetch(`/api/orders/${encodeURIComponent(code.trim())}`);
      const json = await res.json();
      setResult(res.ok ? json.order : null);
    } catch {
      setResult(null);
    }
    setSearched(true);
  };

  const activeStep = result ? 1 : 0;

  return (
    <div className="page">
      <div className="container">
        <nav className="breadcrumbs">
          <Link href="/">الرئيسية</Link>
          <span>/</span>
          <span className="current">تتبع الطلب</span>
        </nav>

        <div className="track-box">
          <div style={{ textAlign: "center" }}>
            <span
              style={{
                width: 64,
                height: 64,
                borderRadius: "50%",
                display: "grid",
                placeItems: "center",
                background: "rgba(255,255,255,.07)",
                margin: "0 auto 14px",
                color: "var(--rose-300)",
              }}
            >
              <TruckIcon size={28} />
            </span>
            <h1 style={{ fontSize: "clamp(22px,2.6vw,28px)", color: "#fff" }}>
              تتبعي طلبك في ثانية
            </h1>
            <p style={{ color: "var(--muted)", fontSize: 13.5, marginTop: 8 }}>
              اكتبي رقم الطلب اللي وصلك في رسالة التأكيد (مثال: MRY-123456)
            </p>
          </div>

          <form className="track-form" onSubmit={search}>
            <input
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder="MRY-123456"
              aria-label="رقم الطلب"
            />
            <button type="submit" className="btn btn-primary">
              تتبع
            </button>
          </form>

          {searched && !result && (
            <div className="track-result">
              <p style={{ color: "#ffb3c0", fontSize: 13.5 }}>
                مفيش طلب بالرقم ده على المتصفح الحالي. لو الطلب اتعمل من جهاز تاني،
                كلمي خدمة العملاء على ١٦٧٨٩ وهنساعدك.
              </p>
              {orders.length > 0 && (
                <div style={{ marginTop: 14 }}>
                  <div style={{ fontSize: 12, color: "var(--muted)", marginBottom: 8 }}>
                    آخر أرقام طلباتك:
                  </div>
                  <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                    {orders.slice(0, 3).map((o) => (
                      <button
                        key={o.number}
                        type="button"
                        className="chip"
                        onClick={() => {
                          setCode(o.number);
                          setResult(o);
                        }}
                      >
                        {o.number}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {result && (
            <div className="track-result">
              <div className="sb-row">
                <span>رقم الطلب</span>
                <strong>{result.number}</strong>
              </div>
              <div className="sb-row">
                <span>الحالة</span>
                <strong style={{ color: "#9ee0b4" }}>{result.status}</strong>
              </div>
              <div className="sb-row">
                <span>الإجمالي</span>
                <strong>{formatPrice(result.total, currency)}</strong>
              </div>
              <div className="sb-row">
                <span>العنوان</span>
                <strong style={{ maxWidth: "62%", textAlign: "end" }}>
                  {result.customer.governorate} — {result.customer.city}
                </strong>
              </div>

              <div className="timeline">
                {STEPS.map((s, i) => (
                  <div className={`tl-item${i <= activeStep ? " done" : ""}`} key={s.key}>
                    <span className="tl-dot">
                      {i <= activeStep && <CheckIcon size={11} />}
                    </span>
                    <div>
                      <div className="tl-title">{s.title}</div>
                      <div className="tl-sub">{s.sub}</div>
                    </div>
                  </div>
                ))}
              </div>

              <div style={{ marginTop: 10 }}>
                <div style={{ fontSize: 12.5, color: "var(--muted)", marginBottom: 8 }}>
                  منتجات الطلب
                </div>
                {result.items.map((i) => (
                  <div
                    key={`${i.slug}-${i.color}`}
                    style={{ display: "flex", gap: 10, alignItems: "center", marginBottom: 10 }}
                  >
                    <img
                      src={i.image}
                      alt={i.name}
                      style={{ width: 44, height: 48, borderRadius: 8, objectFit: "cover" }}
                    />
                    <div style={{ fontSize: 12.5, color: "#fff", flex: 1 }}>
                      {i.name} × {i.qty}
                    </div>
                    <span style={{ fontSize: 12.5, color: "#fff", fontWeight: 700 }}>
                      {formatPrice(i.price * i.qty, currency)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
