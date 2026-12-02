import { NextResponse } from "next/server";
import { guard, jsonError } from "@/lib/admin-auth";
import { listProducts, saveProduct } from "@/lib/store";

export const dynamic = "force-dynamic";

export async function GET() {
  const denied = await guard();
  if (denied) return denied;
  return NextResponse.json({ products: await listProducts() });
}

export async function POST(request) {
  const denied = await guard();
  if (denied) return denied;

  try {
    const body = await request.json();
    const product = await saveProduct(body);
    return NextResponse.json({ product }, { status: 201 });
  } catch (error) {
    return jsonError(error);
  }
}
