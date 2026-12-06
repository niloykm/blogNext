import { NextResponse } from "next/server";
import { getServerAdminSession } from "@/lib/auth/adminAuth";
import {
  deleteSubscriber,
  listSubscribers,
  subscribeEmail,
} from "@/lib/repositories/subscriberRepository";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const RATE_WINDOW_MS = 10 * 60 * 1000;
const MAX_SUBSCRIPTIONS_PER_WINDOW = 8;
const globalForEmailLimit = globalThis;

if (!globalForEmailLimit.__emailSubscribeLimits) {
  globalForEmailLimit.__emailSubscribeLimits = new Map();
}

function getClientIp(request) {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0].trim();
  return request.headers.get("x-real-ip") || "unknown";
}

function isRateLimited(ip) {
  const store = globalForEmailLimit.__emailSubscribeLimits;
  const now = Date.now();
  for (const [key, entry] of store.entries()) {
    if (now > entry.resetAt) store.delete(key);
  }
  const current = store.get(ip);
  if (!current) {
    store.set(ip, { count: 1, resetAt: now + RATE_WINDOW_MS });
    return false;
  }
  if (current.count >= MAX_SUBSCRIPTIONS_PER_WINDOW) {
    return true;
  }
  current.count += 1;
  return false;
}

// POST /api/email (public newsletter subscription)
export async function POST(request) {
  const clientIp = getClientIp(request);
  if (isRateLimited(clientIp)) {
    return NextResponse.json(
      { success: false, msg: "Too many subscription requests. Try again shortly." },
      { status: 429 }
    );
  }

  let rawEmail = "";
  const contentType = request.headers.get("content-type") || "";
  try {
    if (contentType.includes("application/json")) {
      const body = await request.json();
      rawEmail = typeof body?.email === "string" ? body.email : "";
    } else {
      const formData = await request.formData();
      rawEmail = String(formData.get("email") || "");
    }
  } catch {
    return NextResponse.json(
      { success: false, msg: "Invalid subscription payload." },
      { status: 400 }
    );
  }

  const email = rawEmail.trim().toLowerCase();
  if (!email || email.length > 254 || !EMAIL_REGEX.test(email)) {
    return NextResponse.json(
      { success: false, msg: "Please enter a valid email address." },
      { status: 400 }
    );
  }

  try {
    const result = await subscribeEmail(email);
    if (result.alreadySubscribed) {
      return NextResponse.json({
        success: true,
        msg: "You are already subscribed.",
      });
    }
    return NextResponse.json(
      { success: true, msg: "Subscribed to engineering notes." },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST /api/email error:", error.message);
    return NextResponse.json(
      { success: false, msg: "Failed to subscribe email." },
      { status: 503 }
    );
  }
}

// GET /api/email (admin-only PII listing)
export async function GET() {
  const session = await getServerAdminSession();
  if (!session) {
    return NextResponse.json(
      { success: false, msg: "Unauthorized" },
      { status: 401 }
    );
  }

  try {
    const emails = await listSubscribers();
    return NextResponse.json({ emails });
  } catch (error) {
    console.error("GET /api/email error:", error.message);
    return NextResponse.json(
      { success: false, msg: "Failed to fetch emails." },
      { status: 503 }
    );
  }
}

// DELETE /api/email (admin-only PII deletion)
export async function DELETE(request) {
  const session = await getServerAdminSession();
  if (!session) {
    return NextResponse.json(
      { success: false, msg: "Unauthorized" },
      { status: 401 }
    );
  }

  const id = request.nextUrl.searchParams.get("id")?.trim() || "";
  if (!id) {
    return NextResponse.json(
      { success: false, msg: "Invalid subscriber ID." },
      { status: 400 }
    );
  }

  try {
    const deleted = await deleteSubscriber(id);
    if (!deleted) {
      return NextResponse.json(
        { success: false, msg: "Subscriber not found." },
        { status: 404 }
      );
    }
    return NextResponse.json({ success: true, msg: "Subscriber removed." });
  } catch (error) {
    console.error("DELETE /api/email error:", error.message);
    return NextResponse.json(
      { success: false, msg: "Failed to delete subscriber." },
      { status: 503 }
    );
  }
}
