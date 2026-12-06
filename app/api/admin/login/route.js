import { NextResponse } from "next/server";
import {
  buildSessionCookieOptions,
  isAdminAuthConfigured,
  verifyAdminCredentials,
} from "@/lib/auth/adminAuth";
import { ADMIN_SESSION_COOKIE, createSessionToken } from "@/lib/auth/session";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MAX_FAILED_ATTEMPTS = 10;
const WINDOW_MS = 15 * 60 * 1000;
const globalForRateLimit = globalThis;

if (!globalForRateLimit.__adminLoginAttempts) {
  globalForRateLimit.__adminLoginAttempts = new Map();
}

function getClientIp(request) {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    return forwarded.split(",")[0].trim();
  }
  return request.headers.get("x-real-ip") || "unknown";
}

function pruneExpiredAttempts(attempts, now) {
  for (const [key, entry] of attempts.entries()) {
    if (now > entry.resetAt) {
      attempts.delete(key);
    }
  }
}

function checkRateLimit(ip) {
  const attempts = globalForRateLimit.__adminLoginAttempts;
  const now = Date.now();
  pruneExpiredAttempts(attempts, now);
  const entry = attempts.get(ip);
  if (!entry || now > entry.resetAt) {
    return { blocked: false };
  }
  if (entry.count >= MAX_FAILED_ATTEMPTS) {
    return { blocked: true };
  }
  return { blocked: false };
}

function recordFailedAttempt(ip) {
  const attempts = globalForRateLimit.__adminLoginAttempts;
  const now = Date.now();
  pruneExpiredAttempts(attempts, now);
  const entry = attempts.get(ip);
  if (!entry || now > entry.resetAt) {
    attempts.set(ip, { count: 1, resetAt: now + WINDOW_MS });
  } else {
    entry.count += 1;
  }
}

function clearFailedAttempts(ip) {
  globalForRateLimit.__adminLoginAttempts.delete(ip);
}

export async function POST(request) {
  if (!isAdminAuthConfigured()) {
    return NextResponse.json(
      {
        success: false,
        msg: "Admin authentication is not configured on the server.",
      },
      { status: 503 }
    );
  }

  const clientIp = getClientIp(request);
  if (checkRateLimit(clientIp).blocked) {
    return NextResponse.json(
      {
        success: false,
        msg: "Too many login attempts. Please try again later.",
      },
      { status: 429 }
    );
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { success: false, msg: "Invalid request payload." },
      { status: 400 }
    );
  }

  const username = typeof body?.username === "string" ? body.username : "";
  const password = typeof body?.password === "string" ? body.password : "";

  if (!username.trim() || !password) {
    return NextResponse.json(
      { success: false, msg: "Username and password are required." },
      { status: 400 }
    );
  }

  if (!verifyAdminCredentials(username, password)) {
    recordFailedAttempt(clientIp);
    return NextResponse.json(
      { success: false, msg: "Invalid username or password." },
      { status: 401 }
    );
  }

  clearFailedAttempts(clientIp);

  const normalizedUsername = process.env.ADMIN_USERNAME?.trim() || "admin";
  const token = await createSessionToken(normalizedUsername);

  const response = NextResponse.json({
    success: true,
    user: { username: normalizedUsername, role: "admin" },
  });

  response.cookies.set(
    ADMIN_SESSION_COOKIE,
    token,
    buildSessionCookieOptions()
  );

  return response;
}
