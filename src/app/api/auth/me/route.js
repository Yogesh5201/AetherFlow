import { NextResponse } from "next/server";
import { getSessionUser, clearSessionCookie } from "@/lib/auth.js";

export async function GET() {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ user: null }, { status: 200 });
  }
  return NextResponse.json({ user });
}

export async function POST() {
  const response = NextResponse.json({ success: true });
  clearSessionCookie(response.cookies);
  return response;
}

export async function DELETE() {
  const response = NextResponse.json({ success: true, message: "Logged out successfully" });
  clearSessionCookie(response.cookies);
  return response;
}
