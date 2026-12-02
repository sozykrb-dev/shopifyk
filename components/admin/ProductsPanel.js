"use client";

import React, { useMemo, useState } from "react";
import { create, remove, update } from "./api";
import {
  ColorsEditor,
  Field,
  ImagePicker,
  Modal,
  Select,
  TextInput,
  Textarea,
  Toggle,
  money,
} from "./ui";

const blank = (data) => ({
  name: "",
  slug: "",
  brand: data.brands[0]?.slug || "",
  category: data.categories[0]?.slug || "",
  price: "",
  oldPrice: "",
  stock: 5,
  badge: "",
  image: "",
  colors: [{ name: "أسود", hex: "#1c1a1b" }],
  desc: "",
  details: "",
  rating: 4.8,
  reviews: 0,
  active: true,
});

export default function ProductsPanel({ data, reload, notify }) {
  const [query, setQuery] = useState("");
  const [editing, setEditing] = useState(null); // product object or "new"
  const [form, setForm] = useState(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const [confirming, setConfirming] = useState(null);

  const brandName = (slug) =>
    data.brands.find((b) => b.slug === slug)?.name || slug;
  const categoryName = (slug) =>
    data.categories.find((c) => c.slug === slug)?.name || slug;

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return data.products;
    return data.products.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.slug.toLowerCase().includes(q) ||
        brandName(p.brand).includes(q) ||
        categoryName(p.category).includes(q)
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query, data.products, data.brands, data.categories]);

  const openNew = () => {
    setEditing("new");
    setForm(blank(data));
    setError(null);
  };

  const openEdit = (product) => {
    setEditing(product.slug);
    setForm({
      ...product,
      oldPrice: product.oldPrice ?? "",
      details: (product.details || []).join("\n"),
      badge: product.badge ?? "",
      colors: product.colors?.length
        ? product.colors
        : [{ name: "أسود", hex: "#1c1a1b" }],
    });
    setError(null);
  };

  const closeForm = () => {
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
        price: Number(form.price),
        oldPrice: form.oldPrice === "" ? null : Number(form.oldPrice),
        stock: Number(form.stock),
        rating: Number(form.rating),
        reviews: Number(form.reviews),
        details: String(form.details || "")
          .split("\n")
          .map((line) => line.trim())
          .filter(Boolean),
        colors: (form.colors || []).filter((c) => c.name?.trim()),
      };

      if (editing === "new") {
        await create("/api/admin/products", payload);
        notify("تمت إضافة المنتج");
      } else {
        await update(`/api/admin/products/${editing}`, payload);
        notify("تم تحديث المنتج");
      }
      closeForm();
      await reload();
    } catch (saveError) {
      setError(saveError);
    } finally {
      setSaving(false);
    }
  };

  const destroy = async (slug) => {
    try {
      await remove(`/api/admin/products/${slug}`);
      notify("تم حذف المنتج");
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
        <div className="adm-search">
          <span>⌕</span>
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="ابحثي بالاسم أو الماركة أو الفئة…"
            aria-label="بحث في المنتجات"
          />
        </div>
        <span className="adm-pill">{filtered.length} منتج</span>
        <button type="button" className="adm-btn primary" onClick={openNew}>
          + منتج جديد
        </button>
      </div>

      {filtered.length === 0 ? (
        <div className="adm-empty">
          مفيش منتجات مطابقة. جرّبي كلمة تانية أو ضيفي منتج جديد.
        </div>
      ) : (
        <div className="adm-table-wrap">
          <table className="adm-table">
            <thead>
              <tr>
                <th>المنتج</th>
                <th>المتجر</th>
                <th>الفئة</th>
                <th>السعر</th>
                <th>المخزون</th>
                <th>الحالة</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {filtered.map((product) => (
                <tr key={product.slug}>
                  <td>
                    <div className="adm-cell-name">
                      <img className="adm-thumb" src={product.image} alt="" />
                      <div style={{ minWidth: 0 }}>
                        <div style={{ fontWeight: 700 }}>{product.name}</div>
                        <small>{product.slug}</small>
                      </div>
                    </div>
                  </td>
                  <td>{brandName(product.brand)}</td>
                  <td>{categoryName(product.category)}</td>
                  <td>
                    {money(product.price)}
                    {product.oldPrice ? (
                      <small style={{ display: "block", color: "#b6a1aa" }}>
                        بدل {money(product.oldPrice)}
                      </small>
                    ) : null}
                  </td>
                  <td>
                    <span
                      className={`adm-pill ${
                        Number(product.stock) === 0
                          ? "off"
                          : Number(product.stock) <= 3
                          ? "warn"
                          : "ok"
                      }`}
                    >
                      {product.stock}
                    </span>
                  </td>
                  <td>
                    <span
                      className={`adm-pill ${product.active === false ? "off" : "ok"}`}
                    >
                      {product.active === false ? "مخفي" : "ظاهر"}
                    </span>
                  </td>
                  <td>
                    <div className="adm-actions">
                      <button
                        type="button"
                        className="adm-btn sm"
                        onClick={() => openEdit(product)}
                      >
                        تعديل
                      </button>
                      <button
                        type="button"
                        className="adm-btn sm danger"
                        onClick={() => setConfirming(product)}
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
      )}

      {form && (
        <Modal
          title={editing === "new" ? "منتج جديد" : "تعديل المنتج"}
          onClose={closeForm}
          footer={
            <>
              <button
                type="submit"
                form="product-form"
                className="adm-btn primary"
                disabled={saving}
              >
                {saving ? "بيتحفظ…" : editing === "new" ? "إضافة المنتج" : "حفظ التعديلات"}
              </button>
              <button type="button" className="adm-btn ghost" onClick={closeForm}>
                إلغاء
              </button>
            </>
          }
        >
          <form id="product-form" className="adm-form" onSubmit={save}>
            {error && <div className="adm-error">{error.message}</div>}

            <div className="row">
              <Field label="اسم المنتج" error={error?.field === "name" && error.message}>
                <TextInput value={form.name} onChange={set("name")} placeholder="باجيت «بورجوندي» بالجلد المضلّع" />
              </Field>
              <Field label="الرابط (slug)" help="اتركيه فاضي وبيتولد من الاسم">
                <TextInput value={form.slug} onChange={set("slug")} placeholder="burgundy-baguette" />
              </Field>
            </div>

            <div className="row">
              <Field label="المتجر / الماركة">
                <Select
                  value={form.brand}
                  onChange={set("brand")}
                  options={data.brands.map((b) => ({ value: b.slug, label: b.name }))}
                />
              </Field>
              <Field label="الفئة">
                <Select
                  value={form.category}
                  onChange={set("category")}
                  options={data.categories.map((c) => ({
                    value: c.slug,
                    label: c.name,
                  }))}
                />
              </Field>
            </div>

            <div className="row">
              <Field label="السعر (ج.م)" error={error?.field === "price" && error.message}>
                <TextInput
                  type="number"
                  min="1"
                  value={form.price}
                  onChange={set("price")}
                  placeholder="2450"
                />
              </Field>
              <Field label="السعر قبل الخصم" help="اختياري — لو موجود بيظهر مشطوب">
                <TextInput
                  type="number"
                  min="0"
                  value={form.oldPrice}
                  onChange={set("oldPrice")}
                  placeholder="3100"
                />
              </Field>
              <Field label="المخزون">
                <TextInput
                  type="number"
                  min="0"
                  value={form.stock}
                  onChange={set("stock")}
                />
              </Field>
            </div>

            <div className="row">
              <Field label="بادج (اختياري)" help="مثال: الأكثر مبيعًا / جديد">
                <TextInput value={form.badge} onChange={set("badge")} placeholder="جديد" />
              </Field>
              <Field label="عدد التقييمات">
                <TextInput
                  type="number"
                  min="0"
                  value={form.reviews}
                  onChange={set("reviews")}
                />
              </Field>
              <Field label="التقييم">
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

            <ImagePicker value={form.image} onChange={set("image")} />

            <ColorsEditor colors={form.colors} onChange={set("colors")} />

            <Field label="الوصف" help="بيظهر في صفحة المنتج">
              <Textarea value={form.desc} onChange={set("desc")} />
            </Field>

            <Field label="التفاصيل" help="كل سطر بند لوحده">
              <Textarea
                value={form.details}
                onChange={set("details")}
                placeholder={"جلد بقري طبيعي\nالمقاس: 26 × 15 × 8 سم"}
              />
            </Field>

            <Toggle
              checked={form.active !== false}
              onChange={set("active")}
              label="ظاهر في المتجر (اقلبيه لإخفاء المنتج من غير حذفه)"
            />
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
            هتحذفي <strong>{confirming.name}</strong> نهائيًا من المتجر. الخطوة دي
            مش بترجع.
          </p>
        </Modal>
      )}
    </div>
  );
}
