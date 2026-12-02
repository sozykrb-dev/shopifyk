import { NextResponse } from "next/server";
import { guard, jsonError } from "@/lib/admin-auth";
import { listBrands, saveBrand } from "@/lib/store";

export const dynamic = "force-dynamic";

export async function GET() {
  const denied = await guard();
  if (denied) return denied;
  return NextResponse.json({ brands: await listBrands() });
}

export async function POST(request) {
  const denied = await guard();
  if (denied) return denied;
  try {
    const brand = await saveBrand(await request.json());
    return NextResponse.json({ brand }, { status: 201 });
  } catch (error) {
    return jsonError(error);
  }
}
