import { NextResponse } from "next/server";
import { guard, jsonError } from "@/lib/admin-auth";
import { deleteProduct, findProduct, saveProduct } from "@/lib/store";

export const dynamic = "force-dynamic";

export async function GET(_request, { params }) {
  const denied = await guard();
  if (denied) return denied;

  const { slug } = await params;
  const product = await findProduct(slug);
  if (!product) return NextResponse.json({ error: "المنتج مش موجود" }, { status: 404 });
  return NextResponse.json({ product });
}

export async function PATCH(request, { params }) {
  const denied = await guard();
  if (denied) return denied;

  const { slug } = await params;
  try {
    const body = await request.json();
    const existing = await findProduct(slug);
    if (!existing) {
      return NextResponse.json({ error: "المنتج مش موجود" }, { status: 404 });
    }
    const product = await saveProduct({ ...existing, ...body }, slug);
    return NextResponse.json({ product });
  } catch (error) {
    return jsonError(error);
  }
}

export async function DELETE(_request, { params }) {
  const denied = await guard();
  if (denied) return denied;

  const { slug } = await params;
  try {
    return NextResponse.json(await deleteProduct(slug));
  } catch (error) {
    return jsonError(error, 404);
  }
}
