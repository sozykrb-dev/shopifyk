"use client";

import React, { useCallback, useEffect, useState } from "react";
import { api } from "./api";
import Dashboard from "./Dashboard";
import ProductsPanel from "./ProductsPanel";
import BrandsPanel from "./BrandsPanel";
import CategoriesPanel from "./CategoriesPanel";
import OrdersPanel from "./OrdersPanel";
import SettingsPanel from "./SettingsPanel";
import { Field, TextInput } from "./ui";

const TABS = [
  { key: "dashboard", label: "لوحة التحكم", icon: "◎" },
  { key: "products", label: "المنتجات", icon: "◆" },
  { key: "orders", label: "الطلبات", icon: "▤" },
  { key: "brands", label: "المتاجر", icon: "❖" },
  { key: "categories", label: "الفئات", icon: "▦" },
  { key: "settings", label: "الإعدادات", icon: "⚙" },
];

const TITLES = {
  dashboard: ["لوحة التحكم", "نظرة سريعة على المتجر، المبيعات والمخزون"],
  products: ["المنتجات", "أضيفي، عدّلي أو احذفي أي شنطة في المتجر"],
  orders: ["الطلبات", "كل طلب جاي من المتجر — عدّلي حالته واطبعي تفاصيله"],
  brands: ["المتاجر", "الماركات الموثقة اللي بتبيع على ماريمة"],
  categories: ["الفئات", "الفئات اللي بتظهر في المنيو وصفحة الرئيسية"],
  settings: ["الإعدادات", "الشحن، الكوبونات والشريط العلوي"],
};

export default function AdminApp() {
  const [auth, setAuth] = useState("loading");
  const [data, setData] = useState(null);
  const [tab, setTab] = useState("dashboard");
  const [toast, setToast] = useState(null);
  const [error, setError] = useState("");

  const notify = useCallback((message, type = "ok") => {
    setToast({ message, type, id: Date.now() });
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 2800);
    return () => clearTimeout(timer);
  }, [toast]);

  const load = useCallback(async () => {
    try {
      const result = await api("/api/admin/data");
      setData(result);
      setAuth("in");
      return result;
    } catch (loadError) {
      if (loadError.status === 401) {
        setAuth("out");
      } else {
        setError(loadError.message);
        setAuth("out");
      }
      return null;
    }
  }, []);

  useEffect(() => {
    let alive = true;
    (async () => {
      const session = await api("/api/admin/session").catch(() => ({
        authenticated: false,
      }));
      if (!alive) return;
      if (session.authenticated) await load();
      else setAuth("out");
    })();
    return () => {
      alive = false;
    };
  }, [load]);

  const login = async (password) => {
    setError("");
    try {
      await api("/api/admin/session", { method: "POST", body: { password } });
      await load();
    } catch (loginError) {
      setError(loginError.message);
    }
  };

  const logout = async () => {
    await api("/api/admin/session", { method: "DELETE" }).catch(() => {});
    setAuth("out");
    setData(null);
  };

  if (auth === "loading") {
    return (
      <div className="adm adm-login">
        <div className="adm-login-card" style={{ textAlign: "center" }}>
          <h1>MARYMA</h1>
          <p>بنجهز لوحة التحكم…</p>
        </div>
      </div>
    );
  }

  if (auth === "out" || !data) {
    return <LoginScreen onSubmit={login} error={error} />;
  }

  const pending = data.orders.filter((o) => o.status === "قيد التجهيز").length;
  const [title, subtitle] = TITLES[tab];

  return (
    <div className="adm">
      <div className="adm-shell">
        <aside className="adm-side">
          <div className="adm-brand">
            <div>
              <strong>MARYMA</strong>
              <span>ADMIN · لوحة التحكم</span>
            </div>
          </div>

          <nav className="adm-tabs" aria-label="أقسام لوحة التحكم">
            {TABS.map((item) => (
              <button
                key={item.key}
                type="button"
                className={`adm-tab${tab === item.key ? " active" : ""}`}
                onClick={() => setTab(item.key)}
              >
                <span aria-hidden>{item.icon}</span>
                {item.label}
                {item.key === "orders" && pending > 0 && (
                  <span className="dot">{pending}</span>
                )}
              </button>
            ))}
          </nav>

          <div className="adm-side-foot">
            <a className="adm-btn sm" href="/" target="_blank" rel="noreferrer">
              فتح المتجر ↗
            </a>
            <button type="button" className="adm-btn sm ghost" onClick={logout}>
              خروج
            </button>
            {data.storage && (
              <span
                style={{
                  color:
                    data.storage.backend === "supabase" ? "#9fd8a8" : "#a99a9f",
                  fontSize: 11,
                }}
              >
                {data.storage.backend === "supabase"
                  ? "متصل بـ Supabase"
                  : "التخزين: ملف محلي (data/db.json)"}
              </span>
            )}
            {data.storage && !data.storage.writable && (
              <span style={{ color: "#f0c98a", fontSize: 11 }}>
                التحذير: التخزين للقراءة فقط — التعديلات مؤقتة
              </span>
            )}
          </div>
        </aside>

        <main className="adm-main">
          <div className="adm-head">
            <div>
              <h1>{title}</h1>
              <p>{subtitle}</p>
            </div>
            <div className="adm-head-actions">
              <button
                type="button"
                className="adm-btn sm"
                onClick={() => {
                  load().then(() => notify("تم تحديث البيانات"));
                }}
              >
                ↻ تحديث
              </button>
            </div>
          </div>

          {tab === "dashboard" && <Dashboard data={data} onGo={setTab} />}
          {tab === "products" && (
            <ProductsPanel data={data} reload={load} notify={notify} />
          )}
          {tab === "orders" && (
            <OrdersPanel data={data} reload={load} notify={notify} />
          )}
          {tab === "brands" && (
            <BrandsPanel data={data} reload={load} notify={notify} />
          )}
          {tab === "categories" && (
            <CategoriesPanel data={data} reload={load} notify={notify} />
          )}
          {tab === "settings" && (
            <SettingsPanel data={data} reload={load} notify={notify} />
          )}
        </main>
      </div>

      {toast && (
        <div className={`adm-toast${toast.type === "bad" ? " bad" : ""}`}>
          {toast.message}
        </div>
      )}
    </div>
  );
}

function LoginScreen({ onSubmit, error }) {
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (event) => {
    event.preventDefault();
    setBusy(true);
    await onSubmit(password);
    setBusy(false);
  };

  return (
    <div className="adm adm-login">
      <div className="adm-login-card">
        <div className="adm-brand" style={{ justifyContent: "center" }}>
          <div>
            <strong>MARYMA</strong>
            <span style={{ textAlign: "center" }}>ADMIN</span>
          </div>
        </div>
        <h1>لوحة التحكم</h1>
        <p>سجّلي الدخول عشان تضيفي منتجات وتديري المتجر</p>

        {error && <div className="adm-error">{error}</div>}

        <form className="adm-form" onSubmit={submit}>
          <Field label="كلمة السر">
            <TextInput
              type="password"
              value={password}
              onChange={setPassword}
              placeholder="••••••••"
              autoFocus
              autoComplete="current-password"
            />
          </Field>
          <button type="submit" className="adm-btn primary" disabled={busy}>
            {busy ? "بندخل…" : "دخول"}
          </button>
        </form>

        <p style={{ marginTop: 16, fontSize: 11.5, lineHeight: 1.8 }}>
          كلمة السر الافتراضية <strong>maryma2026</strong> — غيّريها من متغير
          البيئة <code>ADMIN_PASSWORD</code> قبل النشر.
        </p>
      </div>
    </div>
  );
}
