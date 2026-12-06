import { NextResponse } from "next/server";
import { getServerAdminSession } from "@/lib/auth/adminAuth";
import {
  createArticle,
  deleteArticle,
  getArticleBySlugOrId,
  listArticles,
} from "@/lib/repositories/articleRepository";
import {
  MediaValidationError,
  StorageConfigError,
  uploadBlogThumbnail,
} from "@/lib/storage/mediaStorage";
import { createArticleSchema } from "@/lib/utils/articles";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request) {
  const blogId = request.nextUrl.searchParams.get("id")?.trim() || "";
  const session = await getServerAdminSession();
  const includeDrafts = Boolean(session);

  try {
    if (blogId) {
      const article = await getArticleBySlugOrId(blogId, { includeDrafts });
      if (!article) {
        return NextResponse.json(
          { success: false, msg: "Blog not found" },
          { status: 404 }
        );
      }
      return NextResponse.json(article);
    }

    const { articles, source } = await listArticles({ includeDrafts });
    return NextResponse.json(
      { blogs: articles, source },
      { headers: { "X-Data-Source": source } }
    );
  } catch (error) {
    console.error("GET /api/blog error:", error.message);
    return NextResponse.json(
      { success: false, blogs: [], msg: "Failed to load blogs." },
      { status: 500 }
    );
  }
}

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
  const description = String(
    formData.get("description") || formData.get("content") || ""
  ).trim();
  const category = String(formData.get("category") || "Technology").trim();
  const author =
    String(formData.get("author") || "").trim() || "Niloy Kumar Mohonta";
  const coverImageUrl = String(formData.get("coverImage") || "").trim();
  const image = formData.get("image");

  let uploaded = { url: coverImageUrl, publicId: "", provider: "" };
  if (image && typeof image === "object" && image.size > 0) {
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
        { success: false, msg: "Failed to upload thumbnail." },
        { status: 502 }
      );
    }
  }

  const parsed = createArticleSchema.safeParse({
    title,
    content: description,
    category,
    author,
    coverImage: uploaded.url,
    tags: formData.get("tags") ? String(formData.get("tags")) : [],
    status: formData.get("status") === "draft" ? "draft" : "published",
  });

  if (!parsed.success) {
    return NextResponse.json(
      {
        success: false,
        msg: parsed.error.issues[0]?.message || "Invalid blog payload.",
      },
      { status: 400 }
    );
  }

  try {
    const { article } = await createArticle({
      ...parsed.data,
      imagePublicId: uploaded.publicId,
      storageProvider: uploaded.provider,
    });
    return NextResponse.json(
      { success: true, msg: "Blog added", blog: article },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST /api/blog create error:", error.message);
    return NextResponse.json(
      { success: false, msg: "Failed to save blog post." },
      { status: 500 }
    );
  }
}

export async function DELETE(request) {
  const session = await getServerAdminSession();
  if (!session) {
    return NextResponse.json(
      { success: false, msg: "Unauthorized" },
      { status: 401 }
    );
  }

  const blogId = request.nextUrl.searchParams.get("id")?.trim() || "";
  if (!blogId) {
    return NextResponse.json(
      { success: false, msg: "Invalid blog ID" },
      { status: 400 }
    );
  }

  try {
    const result = await deleteArticle(blogId);
    if (!result) {
      return NextResponse.json(
        { success: false, msg: "Blog not found" },
        { status: 404 }
      );
    }
    return NextResponse.json({ success: true, msg: "Blog deleted" });
  } catch (error) {
    console.error("DELETE /api/blog error:", error.message);
    return NextResponse.json(
      { success: false, msg: "Failed to delete blog post." },
      { status: 500 }
    );
  }
}
