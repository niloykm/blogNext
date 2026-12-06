import { ArrowDown, PenLine } from "lucide-react";
import Link from "next/link";
import { Suspense } from "react";
import ArticlesExplorer from "@/components/ArticlesExplorer";
import NewsletterForm from "@/components/NewsletterForm";
import SiteFooter from "@/components/SiteFooter";
import SiteHeader from "@/components/SiteHeader";
import { listArticles } from "@/lib/repositories/articleRepository";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const { articles, total, allTags, allCategories } = await listArticles({
    includeDrafts: false,
    sort: "newest",
  });

  return (
    <div className="flex min-h-screen flex-col bg-bg text-ink">
      <SiteHeader activeRoute="home" />

      <main className="flex-1">
        {/* Calm Left-Aligned Editorial Masthead */}
        <section className="border-b border-border">
          <div className="mx-auto max-w-6xl px-5 py-10 sm:px-8 sm:py-14">
            <div className="max-w-3xl space-y-6">
              <div className="inline-flex items-center gap-2 font-mono text-xs text-ink-secondary">
                <span
                  aria-hidden="true"
                  className="inline-block h-1.5 w-1.5 rounded-full bg-accent"
                />
                <span>Engineering Journal · Next.js, Backend &amp; Craft</span>
              </div>

              <h1 className="font-serif text-4xl font-medium leading-[1.12] tracking-tight text-ink sm:text-5xl">
                Field notes on building resilient full-stack software.
              </h1>

              <p className="max-w-2xl text-base leading-relaxed text-ink-secondary sm:text-lg">
                Deep dives into serverless persistence, App Router security,
                editorial frontend craft, and pragmatic architecture—written by{" "}
                <span className="font-medium text-ink">Niloy Kumar Mohonta</span>.
              </p>

              <div className="flex flex-col gap-4 pt-1 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex-1">
                  <NewsletterForm />
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-4 pt-1 text-sm">
                <a
                  href="#articles"
                  className="inline-flex items-center gap-1.5 font-medium text-ink transition-colors duration-200 hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded"
                >
                  <span>Browse {total} articles</span>
                  <ArrowDown className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                </a>
                <span className="text-border-strong" aria-hidden="true">
                  /
                </span>
                <Link
                  href="/write"
                  className="inline-flex items-center gap-1.5 text-ink-secondary transition-colors duration-200 hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded"
                >
                  <PenLine className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                  <span>Open Author Studio</span>
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* #articles Discovery Section */}
        <section
          id="articles"
          className="scroll-mt-20 mx-auto max-w-6xl px-5 py-10 sm:px-8 sm:py-12"
        >
          <div className="mb-8 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 className="font-serif text-2xl font-medium tracking-tight text-ink sm:text-3xl">
                Published Articles
              </h2>
              <p className="mt-1 text-sm text-ink-secondary">
                Search across full article bodies, filter by topic, or sort by
                reading time.
              </p>
            </div>
          </div>

          <Suspense
            fallback={
              <div className="h-64 rounded-xl border border-border bg-surface p-6 text-sm text-ink-muted">
                Loading article index…
              </div>
            }
          >
            <ArticlesExplorer
              initialArticles={articles}
              allTags={allTags}
              allCategories={allCategories}
              totalCount={total}
            />
          </Suspense>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
