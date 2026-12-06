import { NextResponse } from "next/server";
import { ADMIN_SESSION_COOKIE, verifySessionToken } from "./lib/auth/session";

export const config = {
  matcher: [
    "/admin/:path*",
    "/api/blog/:path*",
    "/api/articles/:path*",
    "/api/email/:path*",
    "/api/upload/:path*",
  ],
};

export async function middleware(request) {
  const { pathname } = request.nextUrl;
  const method = request.method.toUpperCase();
  const token = request.cookies.get(ADMIN_SESSION_COOKIE)?.value;
  const session = await verifySessionToken(token);

  if (pathname === "/admin/login") {
    if (session) {
      return NextResponse.redirect(new URL("/admin/blogList", request.url));
    }
    return NextResponse.next();
  }

  if (pathname.startsWith("/admin")) {
    if (!session) {
      const loginUrl = new URL("/admin/login", request.url);
      loginUrl.searchParams.set("next", pathname);
      return NextResponse.redirect(loginUrl);
    }
    return NextResponse.next();
  }

  if (
    pathname.startsWith("/api/blog") ||
    pathname.startsWith("/api/articles") ||
    pathname.startsWith("/api/upload")
  ) {
    if (method === "GET" || method === "HEAD" || method === "OPTIONS") {
      return NextResponse.next();
    }
    if (!session) {
      return NextResponse.json(
        { success: false, msg: "Unauthorized" },
        { status: 401 }
      );
    }
    return NextResponse.next();
  }

  if (pathname.startsWith("/api/email")) {
    if (method === "POST" || method === "OPTIONS") {
      return NextResponse.next();
    }
    if (!session) {
      return NextResponse.json(
        { success: false, msg: "Unauthorized" },
        { status: 401 }
      );
    }
    return NextResponse.next();
  }

  return NextResponse.next();
}
