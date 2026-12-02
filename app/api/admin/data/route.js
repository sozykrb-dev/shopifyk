import { NextResponse } from "next/server";
import { guard } from "@/lib/admin-auth";
import { getCatalog, orderStatuses, storageStatus } from "@/lib/store";

export const dynamic = "force-dynamic";

/** everything the dashboard needs in a single round-trip */
export async function GET() {
  const denied = await guard();
  if (denied) return denied;

  const catalog = await getCatalog();
  return NextResponse.json({
    ...catalog,
    statuses: orderStatuses(),
    storage: storageStatus(),
  });
}
