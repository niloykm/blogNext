import { NextResponse } from "next/server";
import { buildSessionCookieOptions } from "@/lib/auth/adminAuth";
import { ADMIN_SESSION_COOKIE } from "@/lib/auth/session";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST() {
  const response = NextResponse.json({ success: true });
  response.cookies.set(ADMIN_SESSION_COOKIE, "", buildSessionCookieOptions(0));
  return response;
}
