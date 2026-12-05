import mongoose from "mongoose";
import { NextResponse } from "next/server";
import { getServerAdminSession } from "@/lib/auth/adminAuth";
import { connectDB } from "@/lib/config/db";
import { DEFAULT_BLOGS } from "@/lib/data/defaultBlogs";
import BlogModel from "@/lib/models/BlogModel";
import {
  MediaValidationError,
  StorageConfigError,
  deleteBlogThumbnail,
  uploadBlogThumbnail,
} from "@/lib/storage/mediaStorage";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const ALLOWED_CATEGORIES = new Set(["Technology", "Startup", "Lifestyle"]);

async function loadDB() {
  return connectDB();
}

function findFallbackBlog(id) {
  return DEFAULT_BLOGS.find((entry) => entry._id === id) || null;
}

function sanitizeAuthorImg(rawAuthorImg) {
  if (typeof rawAuthorImg !== "string") {
    return "/author_img.jpg";
  }
  const trimmed = rawAuthorImg.trim();
  if (!trimmed || trimmed === "/author_img.png") {
    return "/author_img.jpg";
  }
  if (trimmed.startsWith("/") && !trimmed.startsWith("//")) {
    return trimmed;
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === "https:") {
      return parsed.toString();
    }
  } catch {
    return "/author_img.jpg";
  }
  return "/author_img.jpg";
}

// GET /api/blog (public read, fast-fail DB with fallback feed)
export async function GET(request) {
  const blogId = request.nextUrl.searchParams.get("id")?.trim() || "";
  const source = request.nextUrl.searchParams.get("source")?.trim() || "";

  try {
    await loadDB();

    if (blogId) {
      if (mongoose.Types.ObjectId.isValid(blogId)) {
        const blog = await BlogModel.findById(blogId).lean();
        if (blog) {
          return NextResponse.json(blog);
        }
      }

      const fallbackBlog = findFallbackBlog(blogId);
      if (fallbackBlog) {
        return NextResponse.json(fallbackBlog);
      }

      if (!mongoose.Types.ObjectId.isValid(blogId)) {
        return NextResponse.json(
          { success: false, msg: "Invalid blog ID" },
          { status: 400 }
        );
      }

      return NextResponse.json(
        { success: false, msg: "Blog not found" },
        { status: 404 }
      );
    }

    const blogs = await BlogModel.find({}).sort({ date: -1 }).lean();
    if (blogs.length > 0 || source === "db") {
      return NextResponse.json({ blogs, source: "database" });
    }

    return NextResponse.json(
      { blogs: DEFAULT_BLOGS, source: "fallback" },
      { headers: { "X-Data-Source": "fallback" } }
    );
  } catch (error) {
    console.error("GET /api/blog DB error:", error.message);

    if (blogId) {
      const fallbackBlog = findFallbackBlog(blogId);
      if (fallbackBlog) {
        return NextResponse.json(fallbackBlog, {
          headers: { "X-Data-Source": "fallback" },
        });
      }
      return NextResponse.json(
        { success: false, msg: "Blog not found" },
        { status: 404 }
      );
    }

    if (source === "db") {
      return NextResponse.json(
        {
          success: false,
          blogs: [],
          msg: "Database temporarily unavailable",
        },
        { status: 503 }
      );
    }

    return NextResponse.json(
      { blogs: DEFAULT_BLOGS, source: "fallback" },
      { headers: { "X-Data-Source": "fallback" } }
    );
  }
}

// POST /api/blog (admin-only, cloud object storage)
export async function POST(request) {
  const session = await getServerAdminSession();
  if (!session) {
    return NextResponse.json(
      { success: false, msg: "Unauthorized" },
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

  const title = String(formData.get("title") || "").trim();
  const description = String(formData.get("description") || "").trim();
  const category = String(formData.get("category") || "").trim();
  const author =
    String(formData.get("author") || "").trim() || "Niloy Kumar Mohonta";
  const authorImg = sanitizeAuthorImg(formData.get("authorImg"));
  const image = formData.get("image");

  if (!title || title.length > 200) {
    return NextResponse.json(
      { success: false, msg: "Title is required (max 200 characters)." },
      { status: 400 }
    );
  }
  if (!description || description.length > 50000) {
    return NextResponse.json(
      { success: false, msg: "Description is required." },
      { status: 400 }
    );
  }
  if (!ALLOWED_CATEGORIES.has(category)) {
    return NextResponse.json(
      {
        success: false,
        msg: "Category must be Technology, Startup, or Lifestyle.",
      },
      { status: 400 }
    );
  }

  try {
    await loadDB();
  } catch (error) {
    console.error("POST /api/blog DB error:", error.message);
    return NextResponse.json(
      { success: false, msg: "Database unavailable." },
      { status: 503 }
    );
  }

  let uploaded;
  try {
    uploaded = await uploadBlogThumbnail(image);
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
    console.error("POST /api/blog storage error:", error.message);
    return NextResponse.json(
      { success: false, msg: "Failed to upload thumbnail to cloud storage." },
      { status: 502 }
    );
  }

  try {
    const blog = await BlogModel.create({
      title,
      description,
      category,
      author,
      image: uploaded.url,
      imagePublicId: uploaded.publicId,
      storageProvider: uploaded.provider,
      authorImg,
    });

    return NextResponse.json(
      { success: true, msg: "Blog added", blog },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST /api/blog create error:", error.message);
    await deleteBlogThumbnail({
      imageUrl: uploaded.url,
      imagePublicId: uploaded.publicId,
    });
    return NextResponse.json(
      { success: false, msg: "Failed to save blog post." },
      { status: 500 }
    );
  }
}

// DELETE /api/blog (admin-only)
export async function DELETE(request) {
  const session = await getServerAdminSession();
  if (!session) {
    return NextResponse.json(
      { success: false, msg: "Unauthorized" },
      { status: 401 }
    );
  }

  const blogId = request.nextUrl.searchParams.get("id")?.trim() || "";
  if (!mongoose.Types.ObjectId.isValid(blogId)) {
    return NextResponse.json(
      { success: false, msg: "Invalid blog ID" },
      { status: 400 }
    );
  }

  try {
    await loadDB();
  } catch (error) {
    console.error("DELETE /api/blog DB error:", error.message);
    return NextResponse.json(
      { success: false, msg: "Database unavailable." },
      { status: 503 }
    );
  }

  const blog = await BlogModel.findById(blogId).lean();
  if (!blog) {
    return NextResponse.json(
      { success: false, msg: "Blog not found" },
      { status: 404 }
    );
  }

  await BlogModel.findByIdAndDelete(blogId);
  await deleteBlogThumbnail({
    imageUrl: blog.image,
    imagePublicId: blog.imagePublicId,
  });

  return NextResponse.json({ success: true, msg: "Blog deleted" });
}
