import { NextResponse } from "next/server";
import { guard, jsonError } from "@/lib/admin-auth";
import { deleteCategory, getCatalog, saveCategory } from "@/lib/store";

export const dynamic = "force-dynamic";

export async function PATCH(request, { params }) {
  const denied = await guard();
  if (denied) return denied;

  const { slug } = await params;
  try {
    const { categories } = await getCatalog();
    const existing = categories.find((c) => c.slug === slug);
    if (!existing) {
      return NextResponse.json({ error: "الفئة مش موجودة" }, { status: 404 });
    }
    const category = await saveCategory(
      { ...existing, ...(await request.json()) },
      slug
    );
    return NextResponse.json({ category });
  } catch (error) {
    return jsonError(error);
  }
}

export async function DELETE(_request, { params }) {
  const denied = await guard();
  if (denied) return denied;

  const { slug } = await params;
  try {
    return NextResponse.json(await deleteCategory(slug));
  } catch (error) {
    return jsonError(error, 400);
  }
}
