import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { formatArticleDate, stripMarkdown } from "@/lib/utils/articles";

function escapeRegExp(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function HighlightedText({ text, query }) {
  const cleanQuery = String(query || "").trim();
  if (!cleanQuery || !text) {
    return <>{text}</>;
  }
  const regex = new RegExp(`(${escapeRegExp(cleanQuery)})`, "ig");
  const parts = String(text).split(regex);
  const lowerQuery = cleanQuery.toLowerCase();

  return (
    <>
      {parts.map((part, index) =>
        part.toLowerCase() === lowerQuery ? (
          <mark
            key={`${index}-${part}`}
            className="rounded bg-accent-soft px-0.5 text-ink font-medium"
          >
            {part}
          </mark>
        ) : (
          <span key={`${index}-${part}`}>{part}</span>
        )
      )}
    </>
  );
}

function buildSearchContextSnippet(article, query) {
  const cleanQuery = String(query || "").trim();
  if (!cleanQuery) {
    return article.excerpt;
  }

  const lowerQuery = cleanQuery.toLowerCase();
  if (article.excerpt.toLowerCase().includes(lowerQuery)) {
    return article.excerpt;
  }

  const plainBody = stripMarkdown(article.content || "");
  const matchIdx = plainBody.toLowerCase().indexOf(lowerQuery);
  if (matchIdx === -1) {
    return article.excerpt;
  }

  const start = Math.max(0, matchIdx - 56);
  const end = Math.min(plainBody.length, matchIdx + cleanQuery.length + 110);
  const prefix = start > 0 ? "…" : "";
  const suffix = end < plainBody.length ? "…" : "";
  return `${prefix}${plainBody.slice(start, end).trim()}${suffix}`;
}

export default function ArticleCard({ article, index = 0, query = "" }) {
  const issueNumber = String(index + 1).padStart(2, "0");
  const snippet = buildSearchContextSnippet(article, query);
  const visibleTags = (article.tags || []).slice(0, 3);
  const extraTagCount = Math.max(0, (article.tags || []).length - visibleTags.length);

  return (
    <article className="group relative flex flex-col justify-between rounded-xl border border-border bg-surface p-6 transition-colors duration-200 hover:border-border-strong">
      <div>
        {article.coverImage ? (
          <Link
            href={`/articles/${article.slug}`}
            className="mb-5 block overflow-hidden rounded-lg border border-border bg-surface-subtle"
          >
            <img
              src={article.coverImage}
              alt={article.title}
              className="aspect-[16/9] w-full object-cover transition-transform duration-300 group-hover:scale-[1.015]"
              loading="lazy"
            />
          </Link>
        ) : null}

        <div className="mb-3 flex flex-wrap items-center gap-x-2.5 gap-y-1 font-mono text-xs text-ink-muted tabular-nums">
          <span className="text-accent font-medium">{issueNumber}</span>
          <span aria-hidden="true">·</span>
          <span>{article.category}</span>
          <span aria-hidden="true">·</span>
          <time dateTime={article.publishedAt}>
            {formatArticleDate(article.publishedAt)}
          </time>
          <span aria-hidden="true">·</span>
          <span>{article.readingTime} min read</span>
        </div>

        <h3 className="font-serif text-xl font-medium leading-snug tracking-tight text-ink transition-colors duration-200 group-hover:text-accent sm:text-[1.35rem]">
          <Link
            href={`/articles/${article.slug}`}
            className="focus-visible:outline-none focus-visible:underline"
          >
            <HighlightedText text={article.title} query={query} />
          </Link>
        </h3>

        <p className="mt-2.5 line-clamp-3 text-sm leading-relaxed text-ink-secondary">
          <HighlightedText text={snippet} query={query} />
        </p>

        {visibleTags.length > 0 ? (
          <div className="mt-4 flex flex-wrap items-center gap-1.5">
            {visibleTags.map((tag) => (
              <span
                key={tag}
                className="rounded-md border border-border bg-surface-subtle px-2 py-0.5 font-mono text-[11px] text-ink-secondary"
              >
                <HighlightedText text={tag} query={query} />
              </span>
            ))}
            {extraTagCount > 0 ? (
              <span className="font-mono text-[11px] text-ink-muted">
                +{extraTagCount}
              </span>
            ) : null}
          </div>
        ) : null}
      </div>

      <div className="mt-6 flex items-center justify-between border-t border-border pt-4">
        <span className="text-xs font-medium text-ink-secondary">
          {article.author}
        </span>

        <Link
          href={`/articles/${article.slug}`}
          className="inline-flex items-center gap-1 text-xs font-medium text-ink transition-colors duration-200 group-hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded"
        >
          <span>Read article</span>
          <ArrowUpRight
            className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
            strokeWidth={1.75}
            aria-hidden="true"
          />
        </Link>
      </div>
    </article>
  );
}
