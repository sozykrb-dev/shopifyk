"use client";

import React, { useRef, useState } from "react";

export function Field({ label, error, help, children }) {
  return (
    <div className="adm-field">
      {label && <label>{label}</label>}
      {children}
      {error ? <span className="err">{error}</span> : null}
      {help && !error ? <span className="help">{help}</span> : null}
    </div>
  );
}

export function TextInput({ value, onChange, ...props }) {
  return (
    <input
      value={value ?? ""}
      onChange={(e) => onChange(e.target.value)}
      {...props}
    />
  );
}

export function Textarea({ value, onChange, ...props }) {
  return (
    <textarea
      value={value ?? ""}
      onChange={(e) => onChange(e.target.value)}
      {...props}
    />
  );
}

export function Select({ value, onChange, options, ...props }) {
  return (
    <select value={value ?? ""} onChange={(e) => onChange(e.target.value)} {...props}>
      {options.map((option) => (
        <option key={option.value} value={option.value}>
          {option.label}
        </option>
      ))}
    </select>
  );
}

export function Toggle({ checked, onChange, label }) {
  return (
    <label className="adm-toggle">
      <input
        type="checkbox"
        checked={Boolean(checked)}
        onChange={(e) => onChange(e.target.checked)}
      />
      {label}
    </label>
  );
}

export function Modal({ title, onClose, children, footer }) {
  return (
    <div className="adm-modal-backdrop" onClick={onClose}>
      <div className="adm-modal" onClick={(e) => e.stopPropagation()}>
        <div className="adm-modal-head">
          <h2>{title}</h2>
          <button type="button" className="adm-btn sm ghost" onClick={onClose}>
            إغلاق ✕
          </button>
        </div>
        {children}
        {footer && <div className="adm-modal-foot">{footer}</div>}
      </div>
    </div>
  );
}

export function ImagePicker({ value, onChange, field = "image", label = "الصورة" }) {
  const inputRef = useRef(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const upload = async (file) => {
    if (!file) return;
    setBusy(true);
    setError("");
    try {
      const dataUrl = await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = reject;
        reader.readAsDataURL(file);
      });
      const res = await fetch("/api/admin/upload", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ filename: file.name, dataUrl }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "فشل رفع الصورة");
      onChange(json.path);
    } catch (uploadError) {
      setError(uploadError.message);
    } finally {
      setBusy(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  return (
    <Field label={label} error={error} help="ارفعي صورة (حتى ٥ ميجا) أو اكتبي مسار/رابط الصورة">
      <div className="adm-image">
        {value ? (
          <img src={value} alt="معاينة" />
        ) : (
          <span className="empty">مفيش صورة</span>
        )}
        <div className="stack">
          <TextInput value={value} onChange={onChange} placeholder="/images/p-burgundy.jpg" />
          <div style={{ display: "flex", gap: 8 }}>
            <button
              type="button"
              className="adm-btn sm"
              onClick={() => inputRef.current?.click()}
              disabled={busy}
            >
              {busy ? "برفع…" : "رفع صورة من الجهاز"}
            </button>
            {value && (
              <button
                type="button"
                className="adm-btn sm ghost"
                onClick={() => onChange("")}
              >
                مسح
              </button>
            )}
          </div>
          <input
            ref={inputRef}
            type="file"
            accept="image/*"
            hidden
            onChange={(e) => upload(e.target.files?.[0])}
          />
        </div>
      </div>
    </Field>
  );
}

export function ColorsEditor({ colors, onChange }) {
  const list = colors?.length ? colors : [{ name: "", hex: "#8d5b6b" }];

  const update = (index, patch) => {
    const next = list.map((c, i) => (i === index ? { ...c, ...patch } : c));
    onChange(next);
  };

  return (
    <Field label="الألوان المتاحة" help="كل لون بيظهر كـ swatch في صفحة المنتج">
      <div className="adm-colors">
        {list.map((color, index) => (
          <div className="adm-color-row" key={index}>
            <input
              type="color"
              value={color.hex || "#8d5b6b"}
              onChange={(e) => update(index, { hex: e.target.value })}
              aria-label="لون"
            />
            <TextInput
              value={color.name}
              onChange={(name) => update(index, { name })}
              placeholder="اسم اللون (مثلاً: بورجوندي)"
            />
            <button
              type="button"
              className="adm-btn sm danger"
              onClick={() => onChange(list.filter((_, i) => i !== index))}
              aria-label="حذف اللون"
            >
              ✕
            </button>
          </div>
        ))}
        <div>
          <button
            type="button"
            className="adm-btn sm"
            onClick={() => onChange([...list, { name: "", hex: "#d9c3a9" }])}
          >
            + لون
          </button>
        </div>
      </div>
    </Field>
  );
}

export function StatusPill({ status }) {
  const map = {
    "قيد التجهيز": "warn",
    "تم الشحن": "",
    "تم التوصيل": "ok",
    ملغي: "off",
  };
  return <span className={`adm-pill ${map[status] || ""}`}>{status}</span>;
}

export function money(value) {
  return `${Number(value || 0).toLocaleString("en-US")} ج.م`;
}

export function shortDate(value) {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleDateString("ar-EG", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}
