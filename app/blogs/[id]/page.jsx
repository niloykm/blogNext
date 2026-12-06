import { notFound, permanentRedirect } from "next/navigation";
import { getArticleBySlugOrId } from "@/lib/repositories/articleRepository";

export const dynamic = "force-dynamic";

export default async function LegacyBlogRedirectPage({ params }) {
  const { id } = await params;
  const article = await getArticleBySlugOrId(id, { includeDrafts: false });

  if (!article) {
    notFound();
  }

  permanentRedirect(`/articles/${article.slug}`);
}
