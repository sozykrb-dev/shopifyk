"use client";

import React from "react";
import { money, shortDate, StatusPill } from "./ui";

export default function Dashboard({ data, onGo }) {
  const { products, brands, orders, settings } = data;

  const revenue = orders
    .filter((o) => o.status !== "ملغي")
    .reduce((sum, o) => sum + Number(o.total || 0), 0);
  const pending = orders.filter((o) => o.status === "قيد التجهيز").length;
  const lowStock = products.filter((p) => Number(p.stock) <= 3);
  const outOfStock = products.filter((p) => Number(p.stock) === 0);
  const recent = [...orders]
    .sort((a, b) => new Date(b.date) - new Date(a.date))
    .slice(0, 6);

  const topSellers = [...products]
    .sort((a, b) => Number(b.reviews) - Number(a.reviews))
    .slice(0, 5);

  return (
    <>
      <div className="adm-kpis">
        <div className="adm-kpi">
          <span>إجمالي المبيعات</span>
          <strong>{money(revenue)}</strong>
          <em>{orders.length} طلب</em>
        </div>
        <div className="adm-kpi">
          <span>طلبات محتاجة تجهيز</span>
          <strong>{pending}</strong>
          <em>مستنية تأكيد الشحن</em>
        </div>
        <div className="adm-kpi">
          <span>المنتجات</span>
          <strong>{products.length}</strong>
          <em>{lowStock.length} كمية قليلة · {outOfStock.length} خلص</em>
        </div>
        <div className="adm-kpi">
          <span>المتاجر</span>
          <strong>{brands.length}</strong>
          <em>متجر موثق</em>
        </div>
      </div>

      <div className="adm-grid-2">
        <div className="adm-card">
          <h2>آخر الطلبات</h2>
          <p className="hint">كل طلب جديد من المتجر بيظهر هنا فورًا</p>

          {recent.length === 0 ? (
            <div className="adm-empty">
              مفيش طلبات لسه — جرّبي تعملي طلب من المتجر وهيظهر هنا.
            </div>
          ) : (
            <div className="adm-table-wrap">
              <table className="adm-table">
                <thead>
                  <tr>
                    <th>الطلب</th>
                    <th>العميل</th>
                    <th>الإجمالي</th>
                    <th>الحالة</th>
                    <th>التاريخ</th>
                  </tr>
                </thead>
                <tbody>
                  {recent.map((order) => (
                    <tr key={order.number}>
                      <td>
                        <strong>{order.number}</strong>
                        <small style={{ display: "block", color: "#b6a1aa" }}>
                          {order.items?.length || 0} قطعة
                        </small>
                      </td>
                      <td>{order.customer?.name}</td>
                      <td>{money(order.total)}</td>
                      <td>
                        <StatusPill status={order.status} />
                      </td>
                      <td>{shortDate(order.date)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          <div style={{ marginTop: 14 }}>
            <button className="adm-btn sm" onClick={() => onGo("orders")}>
              كل الطلبات
            </button>
          </div>
        </div>

        <div style={{ display: "grid", gap: 16 }}>
          <div className="adm-card">
            <h2>مخزون محتاج متابعة</h2>
            <p className="hint">منتجات كميتها ٣ أو أقل</p>
            {lowStock.length === 0 ? (
              <div className="adm-empty">المخزون كله تمام ✓</div>
            ) : (
              lowStock.slice(0, 6).map((product) => (
                <div
                  key={product.slug}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 10,
                    padding: "8px 0",
                    borderBottom: "1px solid rgba(255,255,255,.06)",
                  }}
                >
                  <img className="adm-thumb" src={product.image} alt="" />
                  <div style={{ minWidth: 0, flex: 1 }}>
                    <div style={{ fontSize: 12.5, fontWeight: 700 }}>
                      {product.name}
                    </div>
                    <small style={{ color: "#b6a1aa" }}>{product.slug}</small>
                  </div>
                  <span className={`adm-pill ${product.stock ? "warn" : "off"}`}>
                    {product.stock} قطعة
                  </span>
                </div>
              ))
            )}
          </div>

          <div className="adm-card">
            <h2>الأكثر مبيعًا</h2>
            <p className="hint">حسب عدد التقييمات</p>
            {topSellers.map((product, index) => (
              <div
                key={product.slug}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 10,
                  padding: "7px 0",
                  fontSize: 12.5,
                }}
              >
                <strong style={{ color: "#d79aab", width: 18 }}>{index + 1}</strong>
                <span style={{ flex: 1, minWidth: 0 }}>{product.name}</span>
                <span style={{ color: "#b6a1aa" }}>{money(product.price)}</span>
              </div>
            ))}
          </div>

          <div className="adm-card">
            <h2>إعدادات الشحن الحالية</h2>
            <p className="hint">بتظهر للعميل في السلة وصفحة الدفع</p>
            <div style={{ fontSize: 13, display: "grid", gap: 6 }}>
              <div>
                شحن مجاني فوق{" "}
                <strong style={{ color: "#d79aab" }}>{money(settings.freeShipping)}</strong>
              </div>
              <div>
                مصاريف الشحن الافتراضية{" "}
                <strong style={{ color: "#d79aab" }}>{money(settings.shippingFee)}</strong>
              </div>
              <div>
                كوبونات شغالة:{" "}
                {settings.coupons.map((c) => (
                  <span key={c.code} className="adm-pill" style={{ marginInlineStart: 4 }}>
                    {c.code} · {c.percent}%
                  </span>
                ))}
              </div>
            </div>
            <div style={{ marginTop: 12 }}>
              <button className="adm-btn sm" onClick={() => onGo("settings")}>
                تعديل الإعدادات
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
