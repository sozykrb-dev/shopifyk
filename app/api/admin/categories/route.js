import { NextResponse } from "next/server";
import { guard, jsonError } from "@/lib/admin-auth";
import { getCatalog, saveCategory } from "@/lib/store";

export const dynamic = "force-dynamic";

export async function GET() {
  const denied = await guard();
  if (denied) return denied;
  const { categories } = await getCatalog();
  return NextResponse.json({ categories });
}

export async function POST(request) {
  const denied = await guard();
  if (denied) return denied;
  try {
    const category = await saveCategory(await request.json());
    return NextResponse.json({ category }, { status: 201 });
  } catch (error) {
    return jsonError(error);
  }
}
