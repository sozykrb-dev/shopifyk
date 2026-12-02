import { NextResponse } from "next/server";
import { guard } from "@/lib/admin-auth";
import { listOrders } from "@/lib/store";

export const dynamic = "force-dynamic";

export async function GET() {
  const denied = await guard();
  if (denied) return denied;
  return NextResponse.json({ orders: await listOrders() });
}
