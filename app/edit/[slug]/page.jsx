import { notFound } from "next/navigation";
import AuthorStudio from "@/components/AuthorStudio";
import { getServerAdminSession } from "@/lib/auth/adminAuth";
import { getArticleBySlugOrId } from "@/lib/repositories/articleRepository";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Edit Article",
  description: "Edit and update an existing article or draft.",
};

export default async function EditArticlePage({ params }) {
  const { slug } = await params;
  const session = await getServerAdminSession();
  const isDevMode = process.env.NODE_ENV !== "production";

  if (!session) {
    return (
      <AuthorStudio
        initialAuthenticated={false}
        initialArticle={null}
        isDevMode={isDevMode}
      />
    );
  }

  const article = await getArticleBySlugOrId(slug, { includeDrafts: true });
  if (!article) {
    notFound();
  }

  return (
    <AuthorStudio
      initialAuthenticated={true}
      initialArticle={article}
      isDevMode={isDevMode}
    />
  );
}
