import AuthorStudio from "@/components/AuthorStudio";
import { getServerAdminSession } from "@/lib/auth/adminAuth";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Author Studio",
  description: "Write, preview, and publish Markdown engineering articles.",
};

export default async function WritePage() {
  const session = await getServerAdminSession();
  const isDevMode = process.env.NODE_ENV !== "production";

  return (
    <AuthorStudio
      initialAuthenticated={Boolean(session)}
      initialArticle={null}
      isDevMode={isDevMode}
    />
  );
}
