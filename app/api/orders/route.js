import { NextResponse } from "next/server";
import { jsonError, isAdmin } from "@/lib/admin-auth";
import { saveOrder } from "@/lib/store";

export const dynamic = "force-dynamic";

/** public: the storefront posts every checkout here so the admin can see it */
export async function POST(request) {
  try {
    const order = await saveOrder(await request.json());
    return NextResponse.json(
      {
        number: order.number,
        status: order.status,
        total: order.total,
      },
      { status: 201 }
    );
  } catch (error) {
    return jsonError(error);
  }
}

export async function GET() {
  if (!(await isAdmin())) {
    return NextResponse.json({ error: "مش مسموح" }, { status: 401 });
  }
  const { listOrders } = await import("@/lib/store");
  return NextResponse.json({ orders: await listOrders() });
}
