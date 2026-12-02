import { NextResponse } from "next/server";
import { findOrder } from "@/lib/store";

export const dynamic = "force-dynamic";

/** public order tracking — returns only what the customer needs to see */
export async function GET(_request, { params }) {
  const { number } = await params;
  const order = await findOrder(number);
  if (!order) {
    return NextResponse.json({ error: "مفيش طلب بالرقم ده" }, { status: 404 });
  }

  return NextResponse.json({
    order: {
      number: order.number,
      date: order.date,
      status: order.status,
      total: order.total,
      subtotal: order.subtotal,
      shipping: order.shipping,
      discount: order.discount,
      items: order.items,
      customer: {
        name: order.customer?.name,
        governorate: order.customer?.governorate,
        city: order.customer?.city,
        payment: order.customer?.payment,
      },
    },
  });
}
