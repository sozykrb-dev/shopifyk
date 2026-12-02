import { NextResponse } from "next/server";
import { guard, jsonError } from "@/lib/admin-auth";
import { deleteBrand, listBrands, saveBrand } from "@/lib/store";

export const dynamic = "force-dynamic";

export async function PATCH(request, { params }) {
  const denied = await guard();
  if (denied) return denied;

  const { slug } = await params;
  try {
    const brands = await listBrands();
    const existing = brands.find((b) => b.slug === slug);
    if (!existing) {
      return NextResponse.json({ error: "المتجر مش موجود" }, { status: 404 });
    }
    const brand = await saveBrand({ ...existing, ...(await request.json()) }, slug);
    return NextResponse.json({ brand });
  } catch (error) {
    return jsonError(error);
  }
}

export async function DELETE(_request, { params }) {
  const denied = await guard();
  if (denied) return denied;

  const { slug } = await params;
  try {
    return NextResponse.json(await deleteBrand(slug));
  } catch (error) {
    return jsonError(error, 400);
  }
}
