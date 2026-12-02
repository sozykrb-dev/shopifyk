import crypto from "node:crypto";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";

export const ADMIN_COOKIE = "maryma_admin";
const TTL_SECONDS = 60 * 60 * 12;

const secret = () =>
  process.env.ADMIN_SECRET || "maryma-dev-secret-change-me-in-production";

export const adminPassword = () =>
  process.env.ADMIN_PASSWORD || "maryma2026";

const sign = (value) =>
  crypto.createHmac("sha256", secret()).update(value).digest("base64url");

export function createToken(payload = {}) {
  const body = Buffer.from(
    JSON.stringify({ ...payload, exp: Date.now() + TTL_SECONDS * 1000 })
  ).toString("base64url");
  return `${body}.${sign(body)}`;
}

export function verifyToken(token) {
  if (!token || typeof token !== "string") return null;
  const [body, signature] = token.split(".");
  if (!body || !signature) return null;

  const expected = sign(body);
  const a = Buffer.from(signature);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;

  try {
    const payload = JSON.parse(Buffer.from(body, "base64url").toString("utf8"));
    if (!payload.exp || payload.exp < Date.now()) return null;
    return payload;
  } catch {
    return null;
  }
}

export function checkPassword(password) {
  const expected = adminPassword();
  const a = Buffer.from(String(password ?? ""));
  const b = Buffer.from(expected);
  if (a.length !== b.length) {
    // still do a comparison so the timing does not leak the length
    crypto.timingSafeEqual(b, b);
    return false;
  }
  return crypto.timingSafeEqual(a, b);
}

export async function isAdmin() {
  const store = await cookies();
  return Boolean(verifyToken(store.get(ADMIN_COOKIE)?.value));
}

export async function startSession() {
  const store = await cookies();
  store.set(ADMIN_COOKIE, createToken({ role: "admin" }), {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: TTL_SECONDS,
    secure: process.env.NODE_ENV === "production",
  });
}

export async function endSession() {
  const store = await cookies();
  store.delete(ADMIN_COOKIE);
}

/** returns a 401 response when the caller is not logged in, otherwise null */
export async function guard() {
  if (await isAdmin()) return null;
  return NextResponse.json(
    { error: "مش مسموح — سجّلي الدخول الأول" },
    { status: 401 }
  );
}

export function jsonError(error, status = 400) {
  return NextResponse.json(
    { error: error?.message || "حصل خطأ", field: error?.field || null },
    { status }
  );
}
