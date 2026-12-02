"use client";

import React, { useState } from "react";
import { update } from "./api";
import { Field, TextInput } from "./ui";

export default function SettingsPanel({ data, reload, notify }) {
  const [settings, setSettings] = useState(() => ({
    ...data.settings,
    announce: [...(data.settings.announce || [])],
    coupons: data.settings.coupons.map((c) => ({ ...c })),
  }));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);

  const set = (key) => (value) => setSettings((s) => ({ ...s, [key]: value }));

  const setCoupon = (index, patch) =>
    setSettings((s) => ({
      ...s,
      coupons: s.coupons.map((c, i) => (i === index ? { ...c, ...patch } : c)),
    }));

  const setAnnounce = (index, value) =>
    setSettings((s) => ({
      ...s,
      announce: s.announce.map((a, i) => (i === index ? value : a)),
    }));

  const save = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError(null);
    try {
      await update("/api/admin/settings", {
        ...settings,
        freeShipping: Number(settings.freeShipping),
        shippingFee: Number(settings.shippingFee),
        coupons: settings.coupons
          .filter((c) => c.code.trim())
          .map((c) => ({ ...c, percent: Number(c.percent) })),
      });
      notify("تم حفظ الإعدادات");
      await reload();
    } catch (saveError) {
      setError(saveError);
    } finally {
      setSaving(false);
    }
  };

  return (
    <form className="adm-form" onSubmit={save}>
      {error && <div className="adm-error">{error.message}</div>}

      <div className="adm-split">
        <div className="adm-card">
          <h2>الشحن</h2>
          <p className="hint">القيم دي بتتحكم في السلة وصفحة الدفع على طول</p>
          <div className="row">
            <Field label="شحن مجاني فوق (ج.م)">
              <TextInput
                type="number"
                min="0"
                value={settings.freeShipping}
                onChange={set("freeShipping")}
              />
            </Field>
            <Field label="مصاريف الشحن الافتراضية (ج.م)">
              <TextInput
                type="number"
                min="0"
                value={settings.shippingFee}
                onChange={set("shippingFee")}
              />
            </Field>
          </div>
        </div>

        <div className="adm-card">
          <h2>الشريط العلوي</h2>
          <p className="hint">الرسايل اللي بتظهر في أعلى كل صفحة (٣ مقترحة)</p>
          <div className="adm-form">
            {settings.announce.map((line, index) => (
              <Field key={index} label={`رسالة ${index + 1}`}>
                <TextInput
                  value={line}
                  onChange={(value) => setAnnounce(index, value)}
                />
              </Field>
            ))}
          </div>
        </div>
      </div>

      <div className="adm-card">
        <h2>كوبونات الخصم</h2>
        <p className="hint">الكوبون بيتقبل في صفحة الدفع وبيحسب النسبة على الإجمالي الفرعي</p>

        <div className="adm-colors">
          {settings.coupons.map((coupon, index) => (
            <div
              key={index}
              className="adm-color-row"
              style={{ gridTemplateColumns: "1fr 130px 1.2fr auto" }}
            >
              <TextInput
                value={coupon.code}
                onChange={(value) => setCoupon(index, { code: value.toUpperCase() })}
                placeholder="MARYMA20"
                aria-label="كود الكوبون"
              />
              <TextInput
                type="number"
                min="1"
                max="90"
                value={coupon.percent}
                onChange={(value) => setCoupon(index, { percent: value })}
                aria-label="نسبة الخصم"
              />
              <TextInput
                value={coupon.label}
                onChange={(value) => setCoupon(index, { label: value })}
                placeholder="خصم ٢٠٪"
                aria-label="وصف الكوبون"
              />
              <button
                type="button"
                className="adm-btn sm danger"
                onClick={() =>
                  setSettings((s) => ({
                    ...s,
                    coupons: s.coupons.filter((_, i) => i !== index),
                  }))
                }
                aria-label="حذف الكوبون"
              >
                ✕
              </button>
            </div>
          ))}
          <div>
            <button
              type="button"
              className="adm-btn sm"
              onClick={() =>
                setSettings((s) => ({
                  ...s,
                  coupons: [
                    ...s.coupons,
                    { code: "NEW10", percent: 10, label: "خصم ١٠٪" },
                  ],
                }))
              }
            >
              + كوبون
            </button>
          </div>
        </div>
      </div>

      <div style={{ display: "flex", gap: 10 }}>
        <button type="submit" className="adm-btn primary" disabled={saving}>
          {saving ? "بيتحفظ…" : "حفظ الإعدادات"}
        </button>
        <button
          type="button"
          className="adm-btn ghost"
          onClick={() =>
            setSettings({
              ...data.settings,
              announce: [...data.settings.announce],
              coupons: data.settings.coupons.map((c) => ({ ...c })),
            })
          }
        >
          رجوع لآخر حفظ
        </button>
      </div>
    </form>
  );
}
