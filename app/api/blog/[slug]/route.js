import { NextResponse } from "next/server";
import { getServerAdminSession } from "@/lib/auth/adminAuth";
import {
  ArticleConflictError,
  PersistenceUnavailableError,
  deleteArticle,
  getArticleBySlugOrId,
  updateArticle,
} from "@/lib/repositories/articleRepository";
import { articleUpdateSchema } from "@/lib/utils/articleUtils";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(_request, context) {
  const { slug } = await context.params;
  const session = await getServerAdminSession();

  try {
    const article = await getArticleBySlugOrId(slug, {
      includeDrafts: Boolean(session),
    });
    if (!article) {
      return NextResponse.json(
        { success: false, msg: "Article not found." },
        { status: 404 }
      );
    }
    return NextResponse.json({ success: true, article });
  } catch (error) {
    console.error("GET /api/blog/[slug] error:", error.message);
    return NextResponse.json(
      { success: false, msg: "Failed to load article." },
      { status: 500 }
    );
  }
}

async function handleUpdate(request, context) {
  const session = await getServerAdminSession();
  if (!session) {
    return NextResponse.json(
      { success: false, msg: "Unauthorized. Please sign in as author." },
      { status: 401 }
    );
  }

  const { slug } = await context.params;
  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { success: false, msg: "Invalid JSON payload." },
      { status: 400 }
    );
  }

  const parsed = articleUpdateSchema.safeParse(body);
  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0];
    return NextResponse.json(
      {
        success: false,
        msg: firstIssue?.message || "Invalid update payload.",
        issues: parsed.error.issues,
      },
      { status: 400 }
    );
  }

  try {
    const updated = await updateArticle(slug, parsed.data);
    if (!updated) {
      return NextResponse.json(
        { success: false, msg: "Article not found." },
        { status: 404 }
      );
    }
    return NextResponse.json({
      success: true,
      msg:
        updated.article.status === "draft"
          ? "Draft updated."
          : "Article updated.",
      article: updated.article,
      source: updated.dataSource,
    });
  } catch (error) {
    if (error instanceof ArticleConflictError) {
      return NextResponse.json(
        { success: false, msg: error.message },
        { status: 409 }
      );
    }
    if (error instanceof PersistenceUnavailableError) {
      return NextResponse.json(
        { success: false, msg: error.message },
        { status: 503 }
      );
    }
    console.error("PATCH /api/blog/[slug] error:", error.message);
    return NextResponse.json(
      { success: false, msg: "Failed to update article." },
      { status: 500 }
    );
  }
}

export async function PATCH(request, context) {
  return handleUpdate(request, context);
}

export async function PUT(request, context) {
  return handleUpdate(request, context);
}

export async function DELETE(_request, context) {
  const session = await getServerAdminSession();
  if (!session) {
    return NextResponse.json(
      { success: false, msg: "Unauthorized" },
      { status: 401 }
    );
  }

  const { slug } = await context.params;
  try {
    const deleted = await deleteArticle(slug);
    if (!deleted) {
      return NextResponse.json(
        { success: false, msg: "Article not found." },
        { status: 404 }
      );
    }
    return NextResponse.json({ success: true, msg: "Article deleted." });
  } catch (error) {
    if (error instanceof PersistenceUnavailableError) {
      return NextResponse.json(
        { success: false, msg: error.message },
        { status: 503 }
      );
    }
    console.error("DELETE /api/blog/[slug] error:", error.message);
    return NextResponse.json(
      { success: false, msg: "Failed to delete article." },
      { status: 500 }
    );
  }
}
