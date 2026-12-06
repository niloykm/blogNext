"use client";

import { ArrowUpDown, RotateCcw, Search, X } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import ArticleCard from "./ArticleCard";

const SORT_OPTIONS = [
  { value: "newest", label: "Newest" },
  { value: "oldest", label: "Oldest" },
  { value: "shortest", label: "Shortest Read" },
  { value: "longest", label: "Longest Read" },
];

function parseInitialTags(searchParams) {
  const raw = searchParams.getAll("tag");
  if (!raw || raw.length === 0) {
    return [];
  }
  return Array.from(
    new Set(
      raw
        .flatMap((v) => v.split(","))
        .map((v) => v.trim())
        .filter(Boolean)
    )
  );
}

function ArticleSkeletonGrid() {
  return (
    <div
      aria-busy="true"
      aria-label="Loading matching articles"
      className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3"
    >
      {[1, 2, 3].map((item) => (
        <div
          key={item}
          className="flex flex-col overflow-hidden rounded-xl border border-border bg-surface"
        >
          <div className="aspect-[16/10] w-full border-b border-border bg-surface-subtle" />
          <div className="flex flex-1 flex-col justify-between p-5 sm:p-6">
            <div>
              <div className="h-3.5 w-44 rounded bg-surface-subtle" />
              <div className="mt-4 h-6 w-5/6 rounded bg-surface-subtle" />
              <div className="mt-2 h-6 w-3/4 rounded bg-surface-subtle" />
              <div className="mt-4 space-y-2">
                <div className="h-3.5 w-full rounded bg-surface-subtle" />
                <div className="h-3.5 w-11/12 rounded bg-surface-subtle" />
                <div className="h-3.5 w-2/3 rounded bg-surface-subtle" />
              </div>
            </div>
            <div className="mt-5 flex items-center justify-between border-t border-border pt-4">
              <div className="h-3 w-28 rounded bg-surface-subtle" />
              <div className="h-3 w-20 rounded bg-surface-subtle" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

export default function ArticlesExplorer({
  initialArticles = [],
  allTags = [],
  allCategories = [],
  totalCount = 0,
}) {
  const searchParams = useSearchParams();

  const [query, setQuery] = useState(() => searchParams.get("q") || "");
  const [debouncedQuery, setDebouncedQuery] = useState(
    () => searchParams.get("q") || ""
  );
  const [selectedTags, setSelectedTags] = useState(() =>
    parseInitialTags(searchParams)
  );
  const [selectedCategory, setSelectedCategory] = useState(
    () => searchParams.get("category") || "All"
  );
  const [sort, setSort] = useState(() => {
    const raw = searchParams.get("sort") || "newest";
    return SORT_OPTIONS.some((opt) => opt.value === raw) ? raw : "newest";
  });

  const [articles, setArticles] = useState(initialArticles);
  const [availableTags, setAvailableTags] = useState(allTags);
  const [availableCategories, setAvailableCategories] = useState(allCategories);
  const [visibleTotal, setVisibleTotal] = useState(
    totalCount || initialArticles.length
  );
  const [isLoading, setIsLoading] = useState(false);
  const [fetchError, setFetchError] = useState("");
  const [showAllTags, setShowAllTags] = useState(false);

  const hasMountedRef = useRef(false);

  // Debounce search query at 200ms
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(query.trim());
    }, 200);
    return () => clearTimeout(timer);
  }, [query]);

  // Sync URL query params cleanly while preserving #articles hash
  useEffect(() => {
    const params = new URLSearchParams();
    if (debouncedQuery) {
      params.set("q", debouncedQuery);
    }
    if (selectedTags.length > 0) {
      params.set("tag", selectedTags.join(","));
    }
    if (selectedCategory && selectedCategory !== "All") {
      params.set("category", selectedCategory);
    }
    if (sort && sort !== "newest") {
      params.set("sort", sort);
    }

    const qs = params.toString();
    const currentHash = window.location.hash || "";
    const currentUrl = `${window.location.pathname}${window.location.search}${currentHash}`;
    const nextUrl = `${window.location.pathname}${qs ? `?${qs}` : ""}${currentHash}`;
    if (nextUrl !== currentUrl) {
      window.history.replaceState(window.history.state, "", nextUrl);
    }
  }, [debouncedQuery, selectedTags, selectedCategory, sort]);

  // Fetch filtered/sorted articles from /api/articles whenever filters change
  useEffect(() => {
    const hasInitialFilters =
      Boolean(debouncedQuery) ||
      selectedTags.length > 0 ||
      (selectedCategory && selectedCategory !== "All") ||
      sort !== "newest";

    if (!hasMountedRef.current) {
      hasMountedRef.current = true;
      if (!hasInitialFilters) {
        return;
      }
    }

    const controller = new AbortController();
    async function loadFiltered() {
      setIsLoading(true);
      setFetchError("");

      const params = new URLSearchParams();
      if (debouncedQuery) params.set("q", debouncedQuery);
      if (selectedTags.length > 0) params.set("tag", selectedTags.join(","));
      if (selectedCategory && selectedCategory !== "All") {
        params.set("category", selectedCategory);
      }
      if (sort) params.set("sort", sort);

      try {
        const res = await fetch(`/api/articles?${params.toString()}`, {
          signal: controller.signal,
          cache: "no-store",
        });
        if (!res.ok) {
          throw new Error("Failed to load articles.");
        }
        const data = await res.json();
        setArticles(Array.isArray(data.articles) ? data.articles : []);
        if (Array.isArray(data.allTags)) setAvailableTags(data.allTags);
        if (Array.isArray(data.allCategories)) {
          setAvailableCategories(data.allCategories);
        }
        if (typeof data.total === "number") setVisibleTotal(data.total);
      } catch (err) {
        if (err.name === "AbortError") {
          return;
        }
        setFetchError("Could not update search results. Please retry.");
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    }

    loadFiltered();
    return () => controller.abort();
  }, [debouncedQuery, selectedTags, selectedCategory, sort]);

  function toggleTag(tag) {
    setSelectedTags((prev) =>
      prev.some((item) => item.toLowerCase() === tag.toLowerCase())
        ? prev.filter((item) => item.toLowerCase() !== tag.toLowerCase())
        : [...prev, tag]
    );
  }

  function resetFilters() {
    setQuery("");
    setDebouncedQuery("");
    setSelectedTags([]);
    setSelectedCategory("All");
    setSort("newest");
  }

  const hasActiveFilters =
    Boolean(query.trim()) ||
    selectedTags.length > 0 ||
    selectedCategory !== "All" ||
    sort !== "newest";

  const categories = ["All", ...availableCategories];
  const primaryTags = availableTags.slice(0, 6);
  const selectedOutsidePrimary = availableTags.filter(
    (tag) =>
      !primaryTags.some((p) => p.toLowerCase() === tag.toLowerCase()) &&
      selectedTags.some((s) => s.toLowerCase() === tag.toLowerCase())
  );
  const visibleFilterTags = showAllTags
    ? availableTags
    : [...primaryTags, ...selectedOutsidePrimary];
  const hiddenTagCount = Math.max(
    0,
    availableTags.length - visibleFilterTags.length
  );

  return (
    <div className="space-y-6">
      {/* Search, Category & Sort Controls */}
      <div className="rounded-xl border border-border bg-surface p-4 sm:p-5">
        <div className="flex flex-col gap-3 md:flex-row md:items-center">
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted"
              strokeWidth={1.75}
              aria-hidden="true"
            />
            <label htmlFor="article-search" className="sr-only">
              Search articles
            </label>
            <input
              id="article-search"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search titles, tags, or article content…"
              className="h-10 w-full rounded-lg border border-border-strong bg-bg pl-9 pr-9 text-sm text-ink placeholder:text-ink-muted transition-colors duration-200 focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20"
            />
            {query ? (
              <button
                type="button"
                onClick={() => {
                  setQuery("");
                  setDebouncedQuery("");
                }}
                aria-label="Clear search query"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-ink-muted transition-colors hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            ) : null}
          </div>

          <div className="flex items-center gap-2.5">
            <div className="relative flex-1 md:flex-none">
              <ArrowUpDown
                className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-ink-muted"
                strokeWidth={1.75}
                aria-hidden="true"
              />
              <label htmlFor="article-sort" className="sr-only">
                Sort articles
              </label>
              <select
                id="article-sort"
                value={sort}
                onChange={(e) => setSort(e.target.value)}
                className="h-10 w-full rounded-lg border border-border-strong bg-bg pl-8 pr-3 text-sm font-medium text-ink transition-colors duration-200 focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20 md:w-48"
              >
                {SORT_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Categories + Tag Filter Pills */}
        <div className="mt-4 flex flex-col gap-3 border-t border-border pt-4">
          <div
            className="flex flex-wrap items-center gap-1.5"
            role="group"
            aria-label="Filter by category"
          >
            <span className="mr-1 font-mono text-[11px] text-ink-muted">
              Category
            </span>
            {categories.map((cat) => {
              const active = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setSelectedCategory(cat)}
                  className={`rounded-lg px-2.5 py-1 text-xs font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
                    active
                      ? "bg-ink text-bg"
                      : "bg-surface-subtle text-ink-secondary hover:text-ink"
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>

          {availableTags.length > 0 ? (
            <div
              className="flex flex-wrap items-center gap-1.5"
              role="group"
              aria-label="Filter by tags"
            >
              <span className="mr-1 font-mono text-[11px] text-ink-muted">
                Topics
              </span>
              {visibleFilterTags.map((tag) => {
                const isSelected = selectedTags.some(
                  (t) => t.toLowerCase() === tag.toLowerCase()
                );
                return (
                  <button
                    key={tag}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => toggleTag(tag)}
                    className={`rounded-md border px-2 py-0.5 font-mono text-[11px] transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
                      isSelected
                        ? "border-accent bg-accent-soft text-accent font-medium"
                        : "border-border bg-bg text-ink-secondary hover:border-border-strong hover:text-ink"
                    }`}
                  >
                    #{tag}
                  </button>
                );
              })}
              {hiddenTagCount > 0 || showAllTags ? (
                <button
                  type="button"
                  onClick={() => setShowAllTags((prev) => !prev)}
                  className="rounded-md px-2 py-0.5 font-mono text-[11px] font-medium text-ink-muted transition-colors hover:bg-surface-subtle hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                >
                  {showAllTags ? "Show fewer" : `More topics (+${hiddenTagCount})`}
                </button>
              ) : null}
            </div>
          ) : null}
        </div>
      </div>

      {/* Live Status Bar & Active Filter Pills */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="font-mono text-xs text-ink-secondary tabular-nums">
          {isLoading ? (
            "Filtering articles…"
          ) : (
            <>
              Showing <span className="font-medium text-ink">{articles.length}</span>{" "}
              of <span className="font-medium text-ink">{visibleTotal}</span>{" "}
              {visibleTotal === 1 ? "article" : "articles"}
            </>
          )}
        </p>

        {hasActiveFilters ? (
          <div className="flex flex-wrap items-center gap-2">
            {debouncedQuery ? (
              <button
                type="button"
                onClick={() => {
                  setQuery("");
                  setDebouncedQuery("");
                }}
                className="inline-flex items-center gap-1 rounded-md border border-border bg-surface px-2 py-0.5 font-mono text-xs text-ink-secondary hover:border-border-strong hover:text-ink"
              >
                <span>q: &ldquo;{debouncedQuery}&rdquo;</span>
                <X className="h-3 w-3" aria-hidden="true" />
              </button>
            ) : null}
            {selectedCategory !== "All" ? (
              <button
                type="button"
                onClick={() => setSelectedCategory("All")}
                className="inline-flex items-center gap-1 rounded-md border border-border bg-surface px-2 py-0.5 font-mono text-xs text-ink-secondary hover:border-border-strong hover:text-ink"
              >
                <span>{selectedCategory}</span>
                <X className="h-3 w-3" aria-hidden="true" />
              </button>
            ) : null}
            {selectedTags.map((tag) => (
              <button
                key={tag}
                type="button"
                onClick={() => toggleTag(tag)}
                className="inline-flex items-center gap-1 rounded-md border border-accent/30 bg-accent-soft px-2 py-0.5 font-mono text-xs text-accent"
              >
                <span>#{tag}</span>
                <X className="h-3 w-3" aria-hidden="true" />
              </button>
            ))}
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-ink-secondary transition-colors hover:bg-surface-subtle hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              <RotateCcw className="h-3 w-3" aria-hidden="true" />
              <span>Reset filters</span>
            </button>
          </div>
        ) : null}
      </div>

      {/* Results Area */}
      {fetchError ? (
        <div
          role="alert"
          className="rounded-xl border border-red-300 bg-surface p-6 text-sm text-red-700 dark:border-red-900/60 dark:text-red-400"
        >
          {fetchError}
        </div>
      ) : null}

      {isLoading ? (
        <ArticleSkeletonGrid />
      ) : articles.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border-strong bg-surface px-6 py-14 text-center">
          <p className="font-serif text-xl font-medium text-ink">
            No articles match your filters
          </p>
          <p className="mx-auto mt-2 max-w-md text-sm text-ink-secondary">
            Try broadening your search terms, clearing a topic tag, or resetting
            all active filters to browse every published essay.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="mt-5 inline-flex items-center gap-1.5 rounded-lg border border-border-strong bg-surface-subtle px-4 py-2 text-sm font-medium text-ink transition-colors hover:border-accent hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Reset filters</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {articles.map((article, index) => (
            <ArticleCard
              key={article._id || article.slug}
              article={article}
              index={index}
              query={debouncedQuery}
            />
          ))}
        </div>
      )}
    </div>
  );
}
