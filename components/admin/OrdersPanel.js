"use client";

import React, { useMemo, useState } from "react";
import { update } from "./api";
import { Modal, StatusPill, money, shortDate } from "./ui";

export default function OrdersPanel({ data, reload, notify }) {
  const [filter, setFilter] = useState("all");
  const [open, setOpen] = useState(null);
  const [busy, setBusy] = useState(null);

  const orders = useMemo(() => {
    const list = [...data.orders].sort((a, b) => new Date(b.date) - new Date(a.date));
    return filter === "all" ? list : list.filter((o) => o.status === filter);
  }, [data.orders, filter]);

  const revenue = data.orders
    .filter((o) => o.status !== "ملغي")
    .reduce((sum, o) => sum + Number(o.total || 0), 0);

  const changeStatus = async (order, status) => {
    setBusy(order.number);
    try {
      await update(`/api/admin/orders/${order.number}`, { status });
      notify(`الطلب ${order.number}: ${status}`);
      await reload();
      setOpen((current) =>
        current && current.number === order.number
          ? { ...current, status }
          : current
      );
    } catch (error) {
      notify(error.message, "bad");
    } finally {
      setBusy(null);
    }
  };

  return (
    <div className="adm-card">
      <div className="adm-toolbar">
        <button
          type="button"
          className={`adm-btn sm ${filter === "all" ? "primary" : ""}`}
          onClick={() => setFilter("all")}
        >
          الكل ({data.orders.length})
        </button>
        {data.statuses.map((status) => (
          <button
            key={status}
            type="button"
            className={`adm-btn sm ${filter === status ? "primary" : ""}`}
            onClick={() => setFilter(status)}
          >
            {status} (
            {data.orders.filter((o) => o.status === status).length})
          </button>
        ))}
        <span className="adm-pill" style={{ marginInlineStart: "auto" }}>
          مبيعات: {money(revenue)}
        </span>
      </div>

      {orders.length === 0 ? (
        <div className="adm-empty">
          مفيش طلبات هنا. أول ما عميل يخلص checkout الطلب بيوصل تلقائي.
        </div>
      ) : (
        <div className="adm-table-wrap">
          <table className="adm-table">
            <thead>
              <tr>
                <th>الطلب</th>
                <th>العميل</th>
                <th>الموبايل</th>
                <th>الإجمالي</th>
                <th>الحالة</th>
                <th>التاريخ</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {orders.map((order) => (
                <tr key={order.number}>
                  <td>
                    <strong>{order.number}</strong>
                    <small style={{ display: "block", color: "#b6a1aa" }}>
                      {order.items?.length || 0} قطعة
                      {order.customer?.coupon ? ` · ${order.customer.coupon}` : ""}
                    </small>
                  </td>
                  <td>{order.customer?.name}</td>
                  <td dir="ltr" style={{ textAlign: "end" }}>
                    {order.customer?.phone}
                  </td>
                  <td>{money(order.total)}</td>
                  <td>
                    <select
                      className="adm-select"
                      value={order.status}
                      disabled={busy === order.number}
                      onChange={(e) => changeStatus(order, e.target.value)}
                      aria-label={`حالة الطلب ${order.number}`}
                      style={{
                        background: "rgba(255,255,255,.06)",
                        border: "1px solid rgba(255,255,255,.12)",
                        borderRadius: 9,
                        color: "#fff",
                        font: "inherit",
                        fontSize: 12,
                        padding: "6px 8px",
                      }}
                    >
                      {data.statuses.map((status) => (
                        <option key={status} value={status} style={{ background: "#2c1e27" }}>
                          {status}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td>{shortDate(order.date)}</td>
                  <td>
                    <div className="adm-actions">
                      <button
                        type="button"
                        className="adm-btn sm"
                        onClick={() => setOpen(order)}
                      >
                        تفاصيل
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {open && (
        <Modal
          title={`الطلب ${open.number}`}
          onClose={() => setOpen(null)}
          footer={
            <>
              <button
                type="button"
                className="adm-btn primary"
                onClick={() => changeStatus(open, "تم الشحن")}
              >
                علّمي كـ «تم الشحن»
              </button>
              <button
                type="button"
                className="adm-btn"
                onClick={() => changeStatus(open, "تم التوصيل")}
              >
                تم التوصيل
              </button>
              <button
                type="button"
                className="adm-btn ghost"
                onClick={() => setOpen(null)}
              >
                إغلاق
              </button>
            </>
          }
        >
          <div style={{ display: "grid", gap: 14, fontSize: 13.5 }}>
            <div style={{ display: "flex", gap: 10, flexWrap: "wrap", alignItems: "center" }}>
              <StatusPill status={open.status} />
              <span style={{ color: "#b6a1aa" }}>{shortDate(open.date)}</span>
            </div>

            <div className="adm-split">
              <div>
                <strong>العميل</strong>
                <div style={{ color: "#b6a1aa", lineHeight: 2 }}>
                  {open.customer?.name}
                  <br />
                  <span dir="ltr">{open.customer?.phone}</span>
                  {open.customer?.phone2 ? (
                    <>
                      <br />
                      <span dir="ltr">{open.customer.phone2}</span>
                    </>
                  ) : null}
                  <br />
                  {open.customer?.address} — {open.customer?.city}،{" "}
                  {open.customer?.governorate}
                  {open.customer?.notes ? (
                    <>
                      <br />
                      ملاحظات: {open.customer.notes}
                    </>
                  ) : null}
                </div>
              </div>
              <div>
                <strong>الدفع</strong>
                <div style={{ color: "#b6a1aa", lineHeight: 2 }}>
                  {open.customer?.payment}
                  <br />
                  {open.customer?.coupon ? `كوبون: ${open.customer.coupon}` : "بدون كوبون"}
                </div>
              </div>
            </div>

            <div className="adm-table-wrap">
              <table className="adm-table" style={{ minWidth: 380 }}>
                <thead>
                  <tr>
                    <th>المنتج</th>
                    <th>اللون</th>
                    <th>الكمية</th>
                    <th>السعر</th>
                  </tr>
                </thead>
                <tbody>
                  {(open.items || []).map((item, index) => (
                    <tr key={`${item.slug}-${index}`}>
                      <td>{item.name}</td>
                      <td>{item.color}</td>
                      <td>{item.qty}</td>
                      <td>{money(item.price * item.qty)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div style={{ display: "grid", gap: 4, justifySelf: "end", minWidth: 220 }}>
              <Row label="الإجمالي الفرعي" value={money(open.subtotal)} />
              <Row
                label="الشحن"
                value={open.shipping ? money(open.shipping) : "مجاني"}
              />
              {open.discount > 0 && (
                <Row label="الخصم" value={`-${money(open.discount)}`} />
              )}
              <Row label="الإجمالي" value={money(open.total)} strong />
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}

function Row({ label, value, strong }) {
  return (
    <div
      style={{
        display: "flex",
        justifyContent: "space-between",
        gap: 20,
        fontWeight: strong ? 800 : 500,
        color: strong ? "#fff" : "#b6a1aa",
      }}
    >
      <span>{label}</span>
      <span>{value}</span>
    </div>
  );
}
