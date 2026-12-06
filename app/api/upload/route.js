import crypto from "crypto";
import fs from "fs/promises";
import path from "path";
import { NextResponse } from "next/server";
import { getServerAdminSession } from "@/lib/auth/adminAuth";
import {
  detectImageType,
  MAX_IMAGE_BYTES,
  MediaValidationError,
  StorageConfigError,
  uploadBlogThumbnail,
} from "@/lib/storage/mediaStorage";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request) {
  const session = await getServerAdminSession();
  if (!session) {
    return NextResponse.json(
      { success: false, msg: "Authentication required to upload cover images." },
      { status: 401 }
    );
  }

  let formData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json(
      { success: false, msg: "Invalid multipart form data." },
      { status: 400 }
    );
  }

  const file = formData.get("file") || formData.get("image");
  if (!file || typeof file.arrayBuffer !== "function") {
    return NextResponse.json(
      { success: false, msg: "Please select an image file to upload." },
      { status: 400 }
    );
  }

  if (typeof file.size === "number" && file.size === 0) {
    return NextResponse.json(
      { success: false, msg: "Uploaded image file is empty." },
      { status: 400 }
    );
  }

  if (typeof file.size === "number" && file.size > MAX_IMAGE_BYTES) {
    return NextResponse.json(
      { success: false, msg: "Cover image must be 5 MB or smaller." },
      { status: 400 }
    );
  }

  const hasCloudStorage = Boolean(
    process.env.BLOB_READ_WRITE_TOKEN?.trim() ||
      (process.env.CLOUDINARY_CLOUD_NAME?.trim() &&
        process.env.CLOUDINARY_API_KEY?.trim() &&
        process.env.CLOUDINARY_API_SECRET?.trim())
  );

  if (hasCloudStorage) {
    try {
      const uploaded = await uploadBlogThumbnail(file);
      return NextResponse.json({
        success: true,
        url: uploaded.url,
        publicId: uploaded.publicId,
        provider: uploaded.provider,
      });
    } catch (error) {
      if (error instanceof MediaValidationError) {
        return NextResponse.json(
          { success: false, msg: error.message },
          { status: 400 }
        );
      }
      if (error instanceof StorageConfigError) {
        return NextResponse.json(
          { success: false, msg: error.message },
          { status: 503 }
        );
      }
      console.error("POST /api/upload cloud error:", error.message);
      return NextResponse.json(
        { success: false, msg: "Failed to upload cover image to cloud storage." },
        { status: 502 }
      );
    }
  }

  const buffer = Buffer.from(await file.arrayBuffer());
  if (buffer.length === 0) {
    return NextResponse.json(
      { success: false, msg: "Uploaded image file is empty." },
      { status: 400 }
    );
  }
  if (buffer.length > MAX_IMAGE_BYTES) {
    return NextResponse.json(
      { success: false, msg: "Cover image must be 5 MB or smaller." },
      { status: 400 }
    );
  }

  const detected = detectImageType(buffer);
  if (!detected) {
    return NextResponse.json(
      {
        success: false,
        msg: "Unsupported image format. Please upload a PNG, JPEG, WebP, GIF, or AVIF image.",
      },
      { status: 400 }
    );
  }

  if (process.env.NODE_ENV !== "production" && !process.env.VERCEL) {
    try {
      const filename = `${crypto.randomUUID()}.${detected.ext}`;
      const uploadDir = path.join(process.cwd(), "public", "images", "uploads");
      await fs.mkdir(uploadDir, { recursive: true });
      await fs.writeFile(path.join(uploadDir, filename), buffer);
      return NextResponse.json({
        success: true,
        url: `/images/uploads/${filename}`,
        publicId: "",
        provider: "local-dev",
      });
    } catch (error) {
      console.error("POST /api/upload local error:", error.message);
      return NextResponse.json(
        { success: false, msg: "Failed to write local cover image." },
        { status: 500 }
      );
    }
  }

  return NextResponse.json(
    {
      success: false,
      msg: "Cloud image upload is not configured. Pick a curated cover above or paste an image URL.",
    },
    { status: 503 }
  );
}
