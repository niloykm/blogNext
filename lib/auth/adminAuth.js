import crypto from "crypto";
import { cookies } from "next/headers";
import {
  ADMIN_SESSION_COOKIE,
  SESSION_TTL_SECONDS,
  verifySessionToken,
} from "./session.js";

function sha256Digest(value) {
  return crypto.createHash("sha256").update(String(value)).digest();
}

function timingSafeStringEqual(a, b) {
  const hashA = sha256Digest(a);
  const hashB = sha256Digest(b);
  return crypto.timingSafeEqual(hashA, hashB);
}

export function isAdminAuthConfigured() {
  const password = process.env.ADMIN_PASSWORD;
  const secret = process.env.ADMIN_SESSION_SECRET;
  return Boolean(password && secret && secret.length >= 16);
}

export function verifyAdminCredentials(username, password) {
  if (!isAdminAuthConfigured()) {
    return false;
  }
  if (typeof username !== "string" || typeof password !== "string") {
    return false;
  }

  const expectedUsername = process.env.ADMIN_USERNAME?.trim() || "admin";
  const expectedPassword = process.env.ADMIN_PASSWORD;

  const userMatches = timingSafeStringEqual(username.trim(), expectedUsername);
  const passMatches = timingSafeStringEqual(password, expectedPassword);

  return userMatches && passMatches;
}

export async function getServerAdminSession() {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(ADMIN_SESSION_COOKIE)?.value;
    if (!token) {
      return null;
    }
    return await verifySessionToken(token);
  } catch {
    return null;
  }
}

export function buildSessionCookieOptions(maxAge = SESSION_TTL_SECONDS) {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge,
  };
}
