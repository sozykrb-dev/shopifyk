import { NextResponse } from "next/server";
import { guard, jsonError } from "@/lib/admin-auth";
import { getSettings, saveSettings } from "@/lib/store";

export const dynamic = "force-dynamic";

export async function GET() {
  const denied = await guard();
  if (denied) return denied;
  return NextResponse.json({ settings: await getSettings() });
}

export async function PATCH(request) {
  const denied = await guard();
  if (denied) return denied;
  try {
    const settings = await saveSettings(await request.json());
    return NextResponse.json({ settings });
  } catch (error) {
    return jsonError(error);
  }
}
