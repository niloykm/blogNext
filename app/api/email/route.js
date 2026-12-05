import mongoose from "mongoose";
import { NextResponse } from "next/server";
import { getServerAdminSession } from "@/lib/auth/adminAuth";
import { connectDB } from "@/lib/config/db";
import EmailModel from "@/lib/models/EmailModel";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

async function loadDB() {
  return connectDB();
}

// POST /api/email (public newsletter subscription)
export async function POST(request) {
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
    await loadDB();
    const existing = await EmailModel.findOne({ email }).lean();
    if (existing) {
      return NextResponse.json({
        success: true,
        msg: "You are already subscribed.",
      });
    }

    await EmailModel.create({ email });
    return NextResponse.json(
      { success: true, msg: "Email subscribed" },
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
    await loadDB();
    const emails = await EmailModel.find({}).sort({ date: -1 }).lean();
    return NextResponse.json({ emails });
  } catch (error) {
    console.error("GET /api/email error:", error.message);
    return NextResponse.json(
      { success: false, msg: "Failed to fetch emails" },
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
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return NextResponse.json(
      { success: false, msg: "Invalid subscriber ID" },
      { status: 400 }
    );
  }

  try {
    await loadDB();
    const deleted = await EmailModel.findByIdAndDelete(id);
    if (!deleted) {
      return NextResponse.json(
        { success: false, msg: "Subscriber not found" },
        { status: 404 }
      );
    }
    return NextResponse.json({ success: true, msg: "Email deleted" });
  } catch (error) {
    console.error("DELETE /api/email error:", error.message);
    return NextResponse.json(
      { success: false, msg: "Failed to delete email" },
      { status: 503 }
    );
  }
}
