import { NextResponse } from "next/server";
import { getServerAdminSession } from "@/lib/auth/adminAuth";
import {
  deleteArticle,
  getArticleBySlugOrId,
  updateArticle,
} from "@/lib/repositories/articleRepository";
import { updateArticleSchema } from "@/lib/utils/articles";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request, context) {
  try {
    const { slug } = await context.params;
    const session = await getServerAdminSession();
    const article = await getArticleBySlugOrId(slug, {
      includeDrafts: Boolean(session),
    });

    if (!article) {
      return NextResponse.json(
        { success: false, msg: "Article not found." },
        { status: 404 }
      );
    }

    return NextResponse.json({ article });
  } catch (error) {
    console.error("GET /api/articles/[slug] error:", error.message);
    return NextResponse.json(
      { success: false, msg: "Failed to load article." },
      { status: 500 }
    );
  }
}

export async function PATCH(request, context) {
  const session = await getServerAdminSession();
  if (!session) {
    return NextResponse.json(
      { success: false, msg: "Authentication required to update articles." },
      { status: 401 }
    );
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { success: false, msg: "Invalid JSON request body." },
      { status: 400 }
    );
  }

  const parsed = updateArticleSchema.safeParse(body);
  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0];
    return NextResponse.json(
      {
        success: false,
        msg: firstIssue?.message || "Invalid article update payload.",
        issues: parsed.error.issues,
      },
      { status: 400 }
    );
  }

  try {
    const { slug } = await context.params;
    const updated = await updateArticle(slug, parsed.data);
    if (!updated) {
      return NextResponse.json(
        { success: false, msg: "Article not found." },
        { status: 404 }
      );
    }

    return NextResponse.json(
      { success: true, article: updated.article, source: updated.source },
      { headers: { "X-Data-Source": updated.source } }
    );
  } catch (error) {
    console.error("PATCH /api/articles/[slug] error:", error.message);
    return NextResponse.json(
      { success: false, msg: "Failed to update article." },
      { status: 500 }
    );
  }
}

export async function DELETE(request, context) {
  const session = await getServerAdminSession();
  if (!session) {
    return NextResponse.json(
      { success: false, msg: "Authentication required to delete articles." },
      { status: 401 }
    );
  }

  try {
    const { slug } = await context.params;
    const result = await deleteArticle(slug);
    if (!result) {
      return NextResponse.json(
        { success: false, msg: "Article not found." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      deleted: true,
      source: result.source,
    });
  } catch (error) {
    console.error("DELETE /api/articles/[slug] error:", error.message);
    return NextResponse.json(
      { success: false, msg: "Failed to delete article." },
      { status: 500 }
    );
  }
}
