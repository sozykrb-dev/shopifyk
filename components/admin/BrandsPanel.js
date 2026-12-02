"use client";

import React, { useState } from "react";
import { create, remove, update } from "./api";
import { Field, Modal, TextInput, Textarea } from "./ui";

const blank = () => ({
  name: "",
  nameEn: "",
  city: "القاهرة",
  since: new Date().getFullYear(),
  rating: 4.8,
  bio: "",
});

export default function BrandsPanel({ data, reload, notify }) {
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(null);
  const [error, setError] = useState(null);
  const [saving, setSaving] = useState(false);
  const [confirming, setConfirming] = useState(null);

  const productsOf = (slug) =>
    data.products.filter((p) => p.brand === slug).length;

  const openNew = () => {
    setEditing("new");
    setForm(blank());
    setError(null);
  };

  const openEdit = (brand) => {
    setEditing(brand.slug);
    setForm({ ...brand });
    setError(null);
  };

  const close = () => {
    setEditing(null);
    setForm(null);
    setError(null);
  };

  const set = (key) => (value) => setForm((f) => ({ ...f, [key]: value }));

  const save = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError(null);
    try {
      const payload = {
        ...form,
        since: Number(form.since),
        rating: Number(form.rating),
      };
      if (editing === "new") await create("/api/admin/brands", payload);
      else await update(`/api/admin/brands/${editing}`, payload);
      notify(editing === "new" ? "تمت إضافة المتجر" : "تم تحديث المتجر");
      close();
      await reload();
    } catch (saveError) {
      setError(saveError);
    } finally {
      setSaving(false);
    }
  };

  const destroy = async (slug) => {
    try {
      await remove(`/api/admin/brands/${slug}`);
      notify("تم حذف المتجر");
      setConfirming(null);
      await reload();
    } catch (deleteError) {
      setConfirming(null);
      notify(deleteError.message, "bad");
    }
  };

  return (
    <div className="adm-card">
      <div className="adm-toolbar">
        <span className="adm-pill">{data.brands.length} متجر</span>
        <button type="button" className="adm-btn primary" onClick={openNew}>
          + متجر جديد
        </button>
      </div>

      <div className="adm-table-wrap">
        <table className="adm-table">
          <thead>
            <tr>
              <th>المتجر</th>
              <th>City</th>
              <th>من سنة</th>
              <th>التقييم</th>
              <th>منتجات</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {data.brands.map((brand) => (
              <tr key={brand.slug}>
                <td>
                  <div className="adm-cell-name">
                    <span
                      className="adm-thumb"
                      style={{
                        display: "grid",
                        placeItems: "center",
                        fontWeight: 800,
                        color: "#fff",
                        background: "linear-gradient(140deg,#c9879a,#8d5b6b)",
                      }}
                    >
                      {brand.name.replace(/^ال/, "").charAt(0)}
                    </span>
                    <div style={{ minWidth: 0 }}>
                      <div style={{ fontWeight: 700 }}>{brand.name}</div>
                      <small>{brand.nameEn} · {brand.slug}</small>
                    </div>
                  </div>
                </td>
                <td>{brand.city}</td>
                <td>{brand.since}</td>
                <td>★ {brand.rating}</td>
                <td>
                  <span className="adm-pill">{productsOf(brand.slug)}</span>
                </td>
                <td>
                  <div className="adm-actions">
                    <button
                      type="button"
                      className="adm-btn sm"
                      onClick={() => openEdit(brand)}
                    >
                      تعديل
                    </button>
                    <button
                      type="button"
                      className="adm-btn sm danger"
                      onClick={() => setConfirming(brand)}
                    >
                      حذف
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {form && (
        <Modal
          title={editing === "new" ? "متجر جديد" : "تعديل المتجر"}
          onClose={close}
          footer={
            <>
              <button
                type="submit"
                form="brand-form"
                className="adm-btn primary"
                disabled={saving}
              >
                {saving ? "بيتحفظ…" : "حفظ"}
              </button>
              <button type="button" className="adm-btn ghost" onClick={close}>
                إلغاء
              </button>
            </>
          }
        >
          <form id="brand-form" className="adm-form" onSubmit={save}>
            {error && <div className="adm-error">{error.message}</div>}
            <div className="row">
              <Field label="اسم المتجر">
                <TextInput value={form.name} onChange={set("name")} placeholder="أتيليه نور" />
              </Field>
              <Field label="الاسم بالإنجليزي">
                <TextInput
                  value={form.nameEn}
                  onChange={set("nameEn")}
                  placeholder="Atelier Nour"
                />
              </Field>
            </div>
            <div className="row">
              <Field label="المدينة">
                <TextInput value={form.city} onChange={set("city")} />
              </Field>
              <Field label="سنة التأسيس">
                <TextInput type="number" value={form.since} onChange={set("since")} />
              </Field>
              <Field label="التقييم (٠ – ٥)">
                <TextInput
                  type="number"
                  step="0.1"
                  min="0"
                  max="5"
                  value={form.rating}
                  onChange={set("rating")}
                />
              </Field>
            </div>
            <Field label="نبذة عن المتجر">
              <Textarea value={form.bio} onChange={set("bio")} />
            </Field>
          </form>
        </Modal>
      )}

      {confirming && (
        <Modal
          title="تأكيد الحذف"
          onClose={() => setConfirming(null)}
          footer={
            <>
              <button
                type="button"
                className="adm-btn danger"
                onClick={() => destroy(confirming.slug)}
              >
                أيوه، احذفي
              </button>
              <button
                type="button"
                className="adm-btn ghost"
                onClick={() => setConfirming(null)}
              >
                إلغاء
              </button>
            </>
          }
        >
          <p style={{ fontSize: 13.5, lineHeight: 1.9 }}>
            حذف <strong>{confirming.name}</strong> مش هينفع لو لسه عليه منتجات.
          </p>
        </Modal>
      )}
    </div>
  );
}
