import { NextResponse } from "next/server";
import {
  checkPassword,
  endSession,
  isAdmin,
  startSession,
} from "@/lib/admin-auth";

export const dynamic = "force-dynamic";

export async function GET() {
  return NextResponse.json({ authenticated: await isAdmin() });
}

export async function POST(request) {
  let password = "";
  try {
    ({ password } = await request.json());
  } catch {
    password = "";
  }

  if (!checkPassword(password)) {
    return NextResponse.json(
      { error: "كلمة السر غلط" },
      { status: 401 }
    );
  }

  await startSession();
  return NextResponse.json({ ok: true });
}

export async function DELETE() {
  await endSession();
  return NextResponse.json({ ok: true });
}
