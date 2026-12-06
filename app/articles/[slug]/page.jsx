import { ArrowLeft, PenLine } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import ArticleCard from "@/components/ArticleCard";
import CoverImage from "@/components/CoverImage";
import MarkdownRenderer from "@/components/MarkdownRenderer";
import ReadingProgressBar from "@/components/ReadingProgressBar";
import ShareButton from "@/components/ShareButton";
import SiteFooter from "@/components/SiteFooter";
import SiteHeader from "@/components/SiteHeader";
import TableOfContents from "@/components/TableOfContents";
import { getServerAdminSession } from "@/lib/auth/adminAuth";
import {
  getArticleBySlugOrId,
  getRelatedArticles,
} from "@/lib/repositories/articleRepository";
import {
  extractHeadings,
  formatArticleDate,
  getFallbackCoverImage,
  resolveArticleCoverImage,
} from "@/lib/utils/articles";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const article = await getArticleBySlugOrId(slug, { includeDrafts: false });

  if (!article) {
    return {
      title: "Article Not Found",
    };
  }

  const coverImage = resolveArticleCoverImage(article);

  return {
    title: article.title,
    description: article.excerpt,
    openGraph: {
      title: article.title,
      description: article.excerpt,
      type: "article",
      publishedTime: article.publishedAt,
      authors: [article.author],
      tags: article.tags,
      images: [{ url: coverImage, alt: article.title }],
    },
  };
}

export default async function ArticlePage({ params }) {
  const { slug } = await params;
  const session = await getServerAdminSession();
  const article = await getArticleBySlugOrId(slug, {
    includeDrafts: Boolean(session),
  });

  if (!article) {
    notFound();
  }

  const headings = extractHeadings(article.content);
  const relatedArticles = await getRelatedArticles(article, 3);
  const hasToc = headings.length >= 2;
  const coverSrc = resolveArticleCoverImage(article);
  const fallbackSrc = getFallbackCoverImage(article.slug || article.title);

  return (
    <div className="flex min-h-screen flex-col bg-bg text-ink">
      <ReadingProgressBar />
      <SiteHeader activeRoute="articles" />

      <main className="flex-1">
        <article className="mx-auto max-w-6xl px-5 py-10 sm:px-8 sm:py-14">
          {/* Top Breadcrumb */}
          <div className="mb-8 flex flex-wrap items-center justify-between gap-3">
            <Link
              href="/#articles"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-secondary transition-colors duration-200 hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded"
            >
              <ArrowLeft className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
              <span>All articles</span>
            </Link>

            <div className="flex items-center gap-2">
              <ShareButton />
              <Link
                href={`/edit/${article.slug}`}
                className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-surface px-3 py-1.5 text-xs font-medium text-ink-secondary transition-colors duration-200 hover:border-border-strong hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              >
                <PenLine className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Edit</span>
              </Link>
            </div>
          </div>

          {/* Layout Grid: 68ch Article Column + Sticky TOC on XL */}
          <div
            className={
              hasToc
                ? "grid grid-cols-1 gap-12 xl:grid-cols-[minmax(0,68ch)_240px] xl:justify-between"
                : "mx-auto max-w-[68ch]"
            }
          >
            <div className="min-w-0 max-w-[68ch]">
              {/* Article Header */}
              <header className="border-b border-border pb-8">
                <div className="mb-4 flex flex-wrap items-center gap-2 font-mono text-xs text-ink-muted tabular-nums">
                  <span className="rounded-md bg-accent-soft px-2 py-0.5 font-medium text-accent">
                    {article.category}
                  </span>
                  {article.status === "draft" ? (
                    <span className="rounded-md border border-border-strong bg-surface-subtle px-2 py-0.5 font-medium text-ink">
                      Draft
                    </span>
                  ) : null}
                  <span aria-hidden="true">·</span>
                  <time dateTime={article.publishedAt}>
                    {formatArticleDate(article.publishedAt)}
                  </time>
                  <span aria-hidden="true">·</span>
                  <span>{article.readingTime} min read</span>
                </div>

                <h1 className="font-serif text-3xl font-medium leading-[1.16] tracking-tight text-ink sm:text-4xl lg:text-[2.65rem]">
                  {article.title}
                </h1>

                {article.excerpt ? (
                  <p className="mt-4 text-base leading-relaxed text-ink-secondary sm:text-lg">
                    {article.excerpt}
                  </p>
                ) : null}

                <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <Image
                      src={article.authorImg || "/author_img.jpg"}
                      alt={article.author}
                      width={36}
                      height={36}
                      className="h-9 w-9 rounded-full border border-border object-cover"
                    />
                    <div>
                      <p className="text-sm font-medium text-ink">
                        {article.author}
                      </p>
                      <p className="font-mono text-xs text-ink-muted">
                        Author
                      </p>
                    </div>
                  </div>

                  {article.tags?.length > 0 ? (
                    <div className="flex flex-wrap items-center gap-1.5">
                      {article.tags.map((tag) => (
                        <Link
                          key={tag}
                          href={`/?tag=${encodeURIComponent(tag)}#articles`}
                          className="rounded-md border border-border bg-surface-subtle px-2 py-0.5 font-mono text-[11px] text-ink-secondary transition-colors hover:border-border-strong hover:text-ink"
                        >
                          #{tag}
                        </Link>
                      ))}
                    </div>
                  ) : null}
                </div>
              </header>

              {/* Cover Image */}
              <figure className="my-8 aspect-[16/9] w-full overflow-hidden rounded-xl border border-border bg-surface-subtle">
                <CoverImage
                  src={coverSrc}
                  fallbackSrc={fallbackSrc}
                  alt={article.title}
                  className="h-full w-full object-cover"
                  loading="eager"
                />
              </figure>

              {/* Article Body */}
              <div className="pt-8">
                <MarkdownRenderer content={article.content} />
              </div>
            </div>

            {/* Sticky Table of Contents (Desktop XL) */}
            {hasToc ? (
              <aside className="hidden xl:block">
                <TableOfContents headings={headings} />
              </aside>
            ) : null}
          </div>

          {/* Related / Next Articles */}
          {relatedArticles.length > 0 ? (
            <section
              aria-labelledby="related-heading"
              className="mt-16 border-t border-border pt-12"
            >
              <div className="mb-6 flex items-baseline justify-between gap-4">
                <h2
                  id="related-heading"
                  className="font-serif text-2xl font-medium tracking-tight text-ink"
                >
                  Continue reading
                </h2>
                <Link
                  href="/#articles"
                  className="text-sm font-medium text-ink-secondary transition-colors hover:text-ink"
                >
                  View full index
                </Link>
              </div>
              <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
                {relatedArticles.map((item, idx) => (
                  <ArticleCard
                    key={item._id || item.slug}
                    article={item}
                    index={idx}
                  />
                ))}
              </div>
            </section>
          ) : null}
        </article>
      </main>

      <SiteFooter />
    </div>
  );
}
