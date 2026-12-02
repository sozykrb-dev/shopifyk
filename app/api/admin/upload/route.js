import { NextResponse } from "next/server";
import { guard, jsonError } from "@/lib/admin-auth";
import { saveUpload } from "@/lib/store";

export const dynamic = "force-dynamic";

export async function POST(request) {
  const denied = await guard();
  if (denied) return denied;

  try {
    const body = await request.json();
    const upload = await saveUpload({
      filename: body.filename,
      dataUrl: body.dataUrl,
    });
    return NextResponse.json(upload, { status: 201 });
  } catch (error) {
    return jsonError(error);
  }
}
