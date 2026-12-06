import { NextResponse } from "next/server";
import { getServerAdminSession } from "@/lib/auth/adminAuth";
import { createArticle, listArticles } from "@/lib/repositories/articleRepository";
import { createArticleSchema } from "@/lib/utils/articles";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function parseTagParams(searchParams) {
  const raw = searchParams.getAll("tag");
  if (!raw || raw.length === 0) {
    return [];
  }
  return raw
    .flatMap((entry) => String(entry).split(","))
    .map((entry) => entry.trim())
    .filter(Boolean);
}

export async function GET(request) {
  try {
    const { searchParams } = request.nextUrl;
    const q = searchParams.get("q")?.trim() || "";
    const tags = parseTagParams(searchParams);
    const category = searchParams.get("category")?.trim() || "";
    const sort = searchParams.get("sort")?.trim() || "newest";
    const requestedStatus = searchParams.get("status")?.trim() || "published";

    let includeDrafts = false;
    let statusFilter = "published";

    if (requestedStatus === "all" || requestedStatus === "draft") {
      const session = await getServerAdminSession();
      if (!session) {
        return NextResponse.json(
          { success: false, msg: "Unauthorized to read draft articles." },
          { status: 401 }
        );
      }
      includeDrafts = true;
      statusFilter = requestedStatus === "draft" ? "draft" : "";
    }

    const result = await listArticles({
      q,
      tags,
      category,
      sort,
      includeDrafts,
      statusFilter,
    });

    return NextResponse.json(result, {
      headers: { "X-Data-Source": result.source },
    });
  } catch (error) {
    console.error("GET /api/articles error:", error.message);
    return NextResponse.json(
      { success: false, msg: "Failed to load articles." },
      { status: 500 }
    );
  }
}

export async function POST(request) {
  const session = await getServerAdminSession();
  if (!session) {
    return NextResponse.json(
      { success: false, msg: "Authentication required to publish articles." },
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

  const parsed = createArticleSchema.safeParse(body);
  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0];
    return NextResponse.json(
      {
        success: false,
        msg: firstIssue?.message || "Invalid article payload.",
        issues: parsed.error.issues,
      },
      { status: 400 }
    );
  }

  try {
    const { article, source } = await createArticle(parsed.data);
    return NextResponse.json(
      { success: true, article, source },
      { status: 201, headers: { "X-Data-Source": source } }
    );
  } catch (error) {
    console.error("POST /api/articles error:", error.message);
    return NextResponse.json(
      { success: false, msg: "Failed to create article." },
      { status: 500 }
    );
  }
}
