"use client";

import React, { useState } from "react";
import { create, remove, update } from "./api";
import { Field, ImagePicker, Modal, TextInput } from "./ui";

const blank = () => ({
  name: "",
  nameEn: "",
  tagline: "",
  image: "/images/cat-women.jpg",
});

export default function CategoriesPanel({ data, reload, notify }) {
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(null);
  const [error, setError] = useState(null);
  const [saving, setSaving] = useState(false);
  const [confirming, setConfirming] = useState(null);

  const countOf = (slug) =>
    data.products.filter((p) => p.category === slug).length;

  const openNew = () => {
    setEditing("new");
    setForm(blank());
    setError(null);
  };
  const openEdit = (category) => {
    setEditing(category.slug);
    setForm({ ...category });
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
      if (editing === "new") await create("/api/admin/categories", form);
      else await update(`/api/admin/categories/${editing}`, form);
      notify(editing === "new" ? "تمت إضافة الفئة" : "تم تحديث الفئة");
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
      await remove(`/api/admin/categories/${slug}`);
      notify("تم حذف الفئة");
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
        <span className="adm-pill">{data.categories.length} فئة</span>
        <button type="button" className="adm-btn primary" onClick={openNew}>
          + فئة جديدة
        </button>
      </div>

      <div className="adm-split">
        {data.categories.map((category) => (
          <div
            key={category.slug}
            className="adm-card"
            style={{ display: "flex", gap: 12, alignItems: "center", padding: 14 }}
          >
            <img className="adm-thumb" src={category.image} alt="" />
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontWeight: 700, fontSize: 14 }}>{category.name}</div>
              <small style={{ color: "#b6a1aa" }}>
                {category.tagline} · {countOf(category.slug)} منتج
              </small>
            </div>
            <div className="adm-actions">
              <button
                type="button"
                className="adm-btn sm"
                onClick={() => openEdit(category)}
              >
                تعديل
              </button>
              <button
                type="button"
                className="adm-btn sm danger"
                onClick={() => setConfirming(category)}
              >
                حذف
              </button>
            </div>
          </div>
        ))}
      </div>

      {form && (
        <Modal
          title={editing === "new" ? "فئة جديدة" : "تعديل الفئة"}
          onClose={close}
          footer={
            <>
              <button
                type="submit"
                form="category-form"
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
          <form id="category-form" className="adm-form" onSubmit={save}>
            {error && <div className="adm-error">{error.message}</div>}
            <div className="row">
              <Field label="اسم الفئة">
                <TextInput value={form.name} onChange={set("name")} placeholder="شنط كتف" />
              </Field>
              <Field label="الاسم بالإنجليزي">
                <TextInput
                  value={form.nameEn}
                  onChange={set("nameEn")}
                  placeholder="Shoulder Bags"
                />
              </Field>
            </div>
            <Field label="جملة قصيرة" help="بتظهر تحت اسم الفئة">
              <TextInput
                value={form.tagline}
                onChange={set("tagline")}
                placeholder="خفيفة وعملية لكل يوم"
              />
            </Field>
            <ImagePicker value={form.image} onChange={set("image")} label="صورة الفئة" />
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
            حذف فئة <strong>{confirming.name}</strong> مش هينفع لو فيها منتجات.
          </p>
        </Modal>
      )}
    </div>
  );
}
