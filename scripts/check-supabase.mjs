/**
 * Quick health check for the Supabase backend.
 *
 *   npm run db:check
 *
 * Reads .env.local when present (Next.js does not run here), then proves the
 * service-role key can reach the tables and the storage bucket.
 */
import { existsSync, readFileSync } from "node:fs";

if (existsSync(".env.local")) {
  for (const line of readFileSync(".env.local", "utf8").split("\n")) {
    const match = /^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/.exec(line);
    if (match && !process.env[match[1]]) process.env[match[1]] = match[2];
  }
}

const url = (process.env.SUPABASE_URL || "").replace(/\/+$/, "");
const key = process.env.SUPABASE_SERVICE_ROLE_KEY || "";
const bucket = process.env.SUPABASE_BUCKET || "maryma";

if (!url || !key) {
  console.log("SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY مش متظبطين — المتجر شغال على data/db.json");
  process.exit(0);
}

const call = async (path) => {
  const response = await fetch(`${url}${path}`, {
    headers: { apikey: key, Authorization: `Bearer ${key}`, Prefer: "count=exact" },
  });
  if (!response.ok) throw new Error(`${path} → ${response.status} ${await response.text()}`);
  return { count: response.headers.get("content-range")?.split("/")[1], body: await response.json() };
};

const tables = ["products", "brands", "categories", "orders", "settings"];
let failed = false;

for (const table of tables) {
  try {
    const { count, body } = await call(`/rest/v1/maryma_${table}?select=*&limit=1`);
    console.log(`✓ maryma_${table}: ${count ?? body.length} صف`);
  } catch (error) {
    failed = true;
    console.log(`✗ ${error.message}`);
  }
}

try {
  const response = await fetch(`${url}/storage/v1/bucket/${bucket}`, {
    headers: { Authorization: `Bearer ${key}` },
  });
  console.log(response.ok ? `✓ storage bucket "${bucket}"` : `✗ bucket "${bucket}" → ${response.status}`);
  failed ||= !response.ok;
} catch (error) {
  failed = true;
  console.log(`✗ ${error.message}`);
}

if (failed) {
  console.log("\nفي حاجة مش متظبطة — شوف supabase/schema.sql");
  process.exit(1);
}
console.log("\nSupabase جاهز — المتجر هيقرأ ويكتب من Postgres + Storage");
