"use client";

export async function api(path, { method = "GET", body } = {}) {
  const res = await fetch(path, {
    method,
    headers: body ? { "Content-Type": "application/json" } : undefined,
    body: body ? JSON.stringify(body) : undefined,
    cache: "no-store",
  });

  let json = {};
  try {
    json = await res.json();
  } catch {}

  if (!res.ok) {
    const error = new Error(json.error || `خطأ ${res.status}`);
    error.field = json.field;
    error.status = res.status;
    throw error;
  }
  return json;
}

export const create = (path, body) => api(path, { method: "POST", body });
export const update = (path, body) => api(path, { method: "PATCH", body });
export const remove = (path) => api(path, { method: "DELETE" });
