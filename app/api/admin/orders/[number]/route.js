import { NextResponse } from "next/server";
import { guard, jsonError } from "@/lib/admin-auth";
import { updateOrderStatus } from "@/lib/store";

export const dynamic = "force-dynamic";

export async function PATCH(request, { params }) {
  const denied = await guard();
  if (denied) return denied;

  const { number } = await params;
  try {
    const body = await request.json();
    const result = await updateOrderStatus(number, body.status);
    return NextResponse.json(result);
  } catch (error) {
    return jsonError(error);
  }
}
