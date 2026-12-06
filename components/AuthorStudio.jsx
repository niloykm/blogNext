"use client";

import {
  ArrowLeft,
  ArrowUpRight,
  Bold,
  Check,
  Code2,
  Columns2,
  Eye,
  FolderOpen,
  Heading2,
  ImagePlus,
  Link2,
  Lock,
  LogOut,
  PenLine,
  Quote,
  Save,
  Send,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import CoverImage from "@/components/CoverImage";
import MarkdownRenderer from "@/components/MarkdownRenderer";
import SiteHeader from "@/components/SiteHeader";
import {
  ALLOWED_CATEGORIES,
  calculateReadingTime,
  CURATED_COVER_IMAGES,
  formatArticleDate,
  getFallbackCoverImage,
  isSafeCoverImageUrl,
  normalizeTags,
  resolveArticleCoverImage,
  stripMarkdown,
} from "@/lib/utils/articles";

export default function AuthorStudio({
  initialAuthenticated = false,
  initialArticle = null,
  isDevMode = false,
}) {
  const router = useRouter();
  const isEditing = Boolean(initialArticle?.slug);

  const [isAuthenticated, setIsAuthenticated] = useState(initialAuthenticated);
  const [username, setUsername] = useState("admin");
  const [password, setPassword] = useState("");
  const [authError, setAuthError] = useState("");
  const [authLoading, setAuthLoading] = useState(false);

  const [title, setTitle] = useState(initialArticle?.title || "");
  const [excerpt, setExcerpt] = useState(initialArticle?.excerpt || "");
  const [category, setCategory] = useState(
    initialArticle?.category || "Engineering"
  );
  const [author, setAuthor] = useState(
    initialArticle?.author || "Niloy Kumar Mohonta"
  );
  const [coverImage, setCoverImage] = useState(
    initialArticle?.coverImage || ""
  );
  const [tags, setTags] = useState(initialArticle?.tags || []);
  const [tagInput, setTagInput] = useState("");
  const [content, setContent] = useState(initialArticle?.content || "");
  const [currentSlug, setCurrentSlug] = useState(initialArticle?.slug || "");
  const [currentStatus, setCurrentStatus] = useState(
    initialArticle?.status || "draft"
  );

  const [viewMode, setViewMode] = useState("split"); // split | write | preview
  const [savingAction, setSavingAction] = useState(""); // "" | "draft" | "publish"
  const [feedback, setFeedback] = useState(null); // { type: "success" | "error", text: string, slug?: string }

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [studioPosts, setStudioPosts] = useState([]);
  const [postsLoading, setPostsLoading] = useState(false);
  const [confirmDeleteSlug, setConfirmDeleteSlug] = useState("");
  const [deletingSlug, setDeletingSlug] = useState("");
  const [uploadingCover, setUploadingCover] = useState(false);
  const [uploadError, setUploadError] = useState("");

  const textareaRef = useRef(null);
  const coverFileInputRef = useRef(null);

  const resolvedCoverPreview = useMemo(
    () =>
      resolveArticleCoverImage({
        slug: currentSlug,
        title,
        category,
        coverImage: isSafeCoverImageUrl(coverImage) ? coverImage : "",
      }),
    [currentSlug, title, category, coverImage]
  );

  const coverFallbackSrc = useMemo(
    () => getFallbackCoverImage(currentSlug || title || category),
    [currentSlug, title, category]
  );

  const stats = useMemo(() => {
    const plain = stripMarkdown(content);
    const words = plain ? plain.split(/\s+/).filter(Boolean).length : 0;
    const minutes = calculateReadingTime(content);
    return { words, minutes };
  }, [content]);

  async function loadStudioPosts() {
    setPostsLoading(true);
    try {
      const res = await fetch("/api/articles?status=all", { cache: "no-store" });
      if (!res.ok) return;
      const data = await res.json();
      setStudioPosts(Array.isArray(data.articles) ? data.articles : []);
    } catch {
      // ignore drawer fetch failure
    } finally {
      setPostsLoading(false);
    }
  }

  useEffect(() => {
    if (isAuthenticated && drawerOpen) {
      loadStudioPosts();
    }
  }, [isAuthenticated, drawerOpen]);

  async function handleLogin(event) {
    event.preventDefault();
    setAuthError("");
    setAuthLoading(true);

    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.success) {
        setAuthError(data.msg || "Invalid username or password.");
        return;
      }
      setIsAuthenticated(true);
      setPassword("");
      router.refresh();
    } catch {
      setAuthError("Network error while signing in.");
    } finally {
      setAuthLoading(false);
    }
  }

  async function handleLogout() {
    await fetch("/api/admin/logout", { method: "POST" }).catch(() => {});
    setIsAuthenticated(false);
    setDrawerOpen(false);
    router.refresh();
  }

  function addTagFromInput() {
    const nextTags = normalizeTags([...tags, ...tagInput.split(",")]);
    setTags(nextTags);
    setTagInput("");
  }

  function handleTagKeyDown(event) {
    if (event.key === "Enter" || event.key === ",") {
      event.preventDefault();
      if (tagInput.trim()) {
        addTagFromInput();
      }
    } else if (event.key === "Backspace" && !tagInput && tags.length > 0) {
      setTags((prev) => prev.slice(0, -1));
    }
  }

  function removeTag(tagToRemove) {
    setTags((prev) => prev.filter((item) => item !== tagToRemove));
  }

  async function handleCoverFileUpload(event) {
    const file = event.target.files?.[0];
    if (!file) {
      return;
    }
    setUploadError("");
    setUploadingCover(true);

    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.success || !data.url) {
        setUploadError(
          data.msg ||
            "Upload failed. Pick a curated cover or paste a valid image URL."
        );
        return;
      }
      setCoverImage(data.url);
    } catch {
      setUploadError("Network error while uploading cover image.");
    } finally {
      setUploadingCover(false);
      if (coverFileInputRef.current) {
        coverFileInputRef.current.value = "";
      }
    }
  }

  function insertSnippet(before, after = "", placeholder = "text") {
    const el = textareaRef.current;
    if (!el) {
      setContent((prev) => `${prev}${before}${placeholder}${after}`);
      return;
    }
    const start = el.selectionStart ?? content.length;
    const end = el.selectionEnd ?? content.length;
    const selected = content.slice(start, end) || placeholder;
    const nextContent =
      content.slice(0, start) + before + selected + after + content.slice(end);
    setContent(nextContent);
    requestAnimationFrame(() => {
      el.focus();
      const cursorStart = start + before.length;
      el.setSelectionRange(cursorStart, cursorStart + selected.length);
    });
  }

  async function handleSave(targetStatus) {
    setFeedback(null);

    const pendingTags = tagInput.trim()
      ? normalizeTags([...tags, ...tagInput.split(",")])
      : tags;
    if (tagInput.trim()) {
      setTags(pendingTags);
      setTagInput("");
    }

    if (title.trim().length < 3) {
      setFeedback({
        type: "error",
        text: "Title must be at least 3 characters.",
      });
      return;
    }
    if (content.trim().length < 20) {
      setFeedback({
        type: "error",
        text: "Article content must be at least 20 characters.",
      });
      return;
    }
    if (!isSafeCoverImageUrl(coverImage)) {
      setFeedback({
        type: "error",
        text: "Cover image must be a relative path (/...) or an http(s) URL.",
      });
      return;
    }

    setSavingAction(targetStatus);
    const payload = {
      title: title.trim(),
      excerpt: excerpt.trim(),
      content: content.trim(),
      category,
      tags: pendingTags,
      coverImage: coverImage.trim(),
      author: author.trim() || "Niloy Kumar Mohonta",
      status: targetStatus,
    };

    try {
      const endpoint = currentSlug
        ? `/api/articles/${encodeURIComponent(currentSlug)}`
        : "/api/articles";
      const method = currentSlug ? "PATCH" : "POST";

      const res = await fetch(endpoint, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => ({}));

      if (!res.ok || !data.success || !data.article) {
        setFeedback({
          type: "error",
          text: data.msg || "Could not save article.",
        });
        return;
      }

      const saved = data.article;
      setCurrentSlug(saved.slug);
      setCurrentStatus(saved.status);
      setExcerpt(saved.excerpt || "");
      setFeedback({
        type: "success",
        text:
          saved.status === "published"
            ? isEditing
              ? "Article updated and live."
              : "Article published and live."
            : "Draft saved.",
        slug: saved.slug,
        status: saved.status,
      });

      if (drawerOpen) {
        loadStudioPosts();
      }
      router.refresh();
    } catch {
      setFeedback({
        type: "error",
        text: "Network error while saving article.",
      });
    } finally {
      setSavingAction("");
    }
  }

  async function handleDeletePost(slug) {
    setDeletingSlug(slug);
    try {
      const res = await fetch(`/api/articles/${encodeURIComponent(slug)}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        setFeedback({
          type: "error",
          text: "Failed to delete article.",
        });
        return;
      }
      setStudioPosts((prev) => prev.filter((item) => item.slug !== slug));
      setConfirmDeleteSlug("");
      if (currentSlug === slug) {
        router.push("/write");
        setCurrentSlug("");
        setTitle("");
        setExcerpt("");
        setContent("");
        setTags([]);
        setCoverImage("");
        setFeedback({ type: "success", text: "Article deleted." });
      }
      router.refresh();
    } catch {
      setFeedback({
        type: "error",
        text: "Network error while deleting article.",
      });
    } finally {
      setDeletingSlug("");
    }
  }

  if (!isAuthenticated) {
    return (
      <div className="flex min-h-screen flex-col bg-bg text-ink">
        <SiteHeader activeRoute="write" />
        <main className="flex flex-1 items-center justify-center px-5 py-12">
          <div className="w-full max-w-md rounded-xl border border-border bg-surface p-7 sm:p-8">
            <div className="mb-6 flex items-center gap-3">
              <div className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-border-strong bg-surface-subtle text-accent">
                <Lock className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
              </div>
              <div>
                <h1 className="font-serif text-2xl font-medium tracking-tight text-ink">
                  Author Studio
                </h1>
                <p className="text-xs text-ink-secondary">
                  Sign in to write, edit drafts, and publish articles.
                </p>
              </div>
            </div>

            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label
                  htmlFor="studio-username"
                  className="mb-1.5 block text-xs font-medium text-ink-secondary"
                >
                  Username
                </label>
                <input
                  id="studio-username"
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  required
                  autoComplete="username"
                  className="h-10 w-full rounded-lg border border-border-strong bg-bg px-3 text-sm text-ink focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20"
                />
              </div>

              <div>
                <label
                  htmlFor="studio-password"
                  className="mb-1.5 block text-xs font-medium text-ink-secondary"
                >
                  Password
                </label>
                <input
                  id="studio-password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  autoComplete="current-password"
                  placeholder="Enter studio password"
                  className="h-10 w-full rounded-lg border border-border-strong bg-bg px-3 text-sm text-ink placeholder:text-ink-muted focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20"
                />
              </div>

              {authError ? (
                <p
                  role="alert"
                  className="rounded-lg border border-red-300 bg-red-50 px-3 py-2 text-xs text-red-700 dark:border-red-900/60 dark:bg-red-950/30 dark:text-red-300"
                >
                  {authError}
                </p>
              ) : null}

              <button
                type="submit"
                disabled={authLoading}
                className="inline-flex h-10 w-full items-center justify-center rounded-lg bg-ink px-4 text-sm font-medium text-bg transition-colors duration-200 hover:bg-accent hover:text-white disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              >
                {authLoading ? "Signing in…" : "Unlock Author Studio"}
              </button>
            </form>

            {isDevMode ? (
              <p className="mt-4 rounded-lg border border-border bg-surface-subtle px-3 py-2 font-mono text-[11px] leading-relaxed text-ink-secondary">
                Local dev mode: credentials come from{" "}
                <span className="text-ink">ADMIN_USERNAME</span> &amp;{" "}
                <span className="text-ink">ADMIN_PASSWORD</span> in{" "}
                <span className="text-ink">.env.local</span>.
              </p>
            ) : null}

            <div className="mt-6 border-t border-border pt-4 text-center">
              <Link
                href="/#articles"
                className="inline-flex items-center gap-1 text-xs font-medium text-ink-secondary hover:text-ink"
              >
                <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Back to published articles</span>
              </Link>
            </div>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-bg text-ink">
      {/* Studio Top Bar */}
      <header className="sticky top-0 z-40 border-b border-border bg-bg/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-2.5 sm:px-6">
          <div className="flex items-center gap-3">
            <Link
              href="/#articles"
              className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1 text-xs font-medium text-ink-secondary transition-colors hover:bg-surface-subtle hover:text-ink"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Articles</span>
            </Link>
            <span className="text-border-strong" aria-hidden="true">
              /
            </span>
            <span className="font-serif text-base font-medium text-ink">
              Studio
            </span>
            <span className="rounded-md border border-border bg-surface-subtle px-2 py-0.5 font-mono text-[11px] text-ink-secondary">
              {currentSlug
                ? currentStatus === "published"
                  ? "Published"
                  : "Draft"
                : "New post"}
            </span>
          </div>

          {/* View Mode Toggle + Word Count + Actions */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="hidden font-mono text-xs text-ink-muted tabular-nums md:inline">
              {stats.words} words · {stats.minutes} min read
            </span>

            <div
              className="inline-flex rounded-lg border border-border bg-surface p-0.5"
              role="group"
              aria-label="Editor view mode"
            >
              <button
                type="button"
                onClick={() => setViewMode("write")}
                aria-pressed={viewMode === "write"}
                className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                  viewMode === "write"
                    ? "bg-surface-subtle text-ink"
                    : "text-ink-secondary hover:text-ink"
                }`}
              >
                <PenLine className="h-3.5 w-3.5" aria-hidden="true" />
                <span className="hidden sm:inline">Write</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode("split")}
                aria-pressed={viewMode === "split"}
                className={`hidden items-center gap-1 rounded-md px-2.5 py-1 text-xs font-medium transition-colors lg:inline-flex ${
                  viewMode === "split"
                    ? "bg-surface-subtle text-ink"
                    : "text-ink-secondary hover:text-ink"
                }`}
              >
                <Columns2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Split</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode("preview")}
                aria-pressed={viewMode === "preview"}
                className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                  viewMode === "preview"
                    ? "bg-surface-subtle text-ink"
                    : "text-ink-secondary hover:text-ink"
                }`}
              >
                <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                <span className="hidden sm:inline">Preview</span>
              </button>
            </div>

            <button
              type="button"
              onClick={() => setDrawerOpen((prev) => !prev)}
              aria-expanded={drawerOpen}
              className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-surface px-2.5 py-1.5 text-xs font-medium text-ink-secondary transition-colors hover:border-border-strong hover:text-ink"
            >
              <FolderOpen className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Posts</span>
            </button>

            <button
              type="button"
              disabled={Boolean(savingAction)}
              onClick={() => handleSave("draft")}
              className="inline-flex items-center gap-1.5 rounded-lg border border-border-strong bg-surface px-3 py-1.5 text-xs font-medium text-ink transition-colors hover:bg-surface-subtle disabled:opacity-60"
            >
              <Save className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{savingAction === "draft" ? "Saving…" : "Save Draft"}</span>
            </button>

            <button
              type="button"
              disabled={Boolean(savingAction)}
              onClick={() => handleSave("published")}
              className="inline-flex items-center gap-1.5 rounded-lg bg-accent px-3.5 py-1.5 text-xs font-medium text-white transition-opacity hover:opacity-90 disabled:opacity-60"
            >
              <Send className="h-3.5 w-3.5" aria-hidden="true" />
              <span>
                {savingAction === "published"
                  ? "Publishing…"
                  : currentSlug && currentStatus === "published"
                    ? "Update"
                    : "Publish"}
              </span>
            </button>

            <button
              type="button"
              onClick={handleLogout}
              title="Sign out"
              aria-label="Sign out of Author Studio"
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-border bg-surface text-ink-secondary transition-colors hover:border-border-strong hover:text-ink"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </header>

      {/* Inline Feedback Banner */}
      {feedback ? (
        <div className="mx-auto mt-4 w-full max-w-7xl px-4 sm:px-6">
          <div
            role={feedback.type === "error" ? "alert" : "status"}
            className={`flex flex-wrap items-center justify-between gap-3 rounded-xl border px-4 py-3 text-sm ${
              feedback.type === "error"
                ? "border-red-300 bg-surface text-red-700 dark:border-red-900/60 dark:text-red-300"
                : "border-border-strong bg-surface text-ink"
            }`}
          >
            <div className="flex items-center gap-2">
              {feedback.type === "success" ? (
                <Check className="h-4 w-4 text-accent" aria-hidden="true" />
              ) : null}
              <span>{feedback.text}</span>
            </div>

            {feedback.slug ? (
              <div className="flex items-center gap-3">
                <Link
                  href={`/articles/${feedback.slug}`}
                  className="inline-flex items-center gap-1 font-medium text-accent hover:underline"
                >
                  <span>
                    {feedback.status === "draft"
                      ? "Preview draft"
                      : "View published article"}
                  </span>
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>
            ) : null}
          </div>
        </div>
      ) : null}

      {/* My Posts Slide-Down Panel */}
      {drawerOpen ? (
        <section
          aria-label="Manage existing articles and drafts"
          className="mx-auto mt-4 w-full max-w-7xl px-4 sm:px-6"
        >
          <div className="rounded-xl border border-border bg-surface p-4 sm:p-5">
            <div className="mb-3 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <h2 className="font-serif text-lg font-medium text-ink">
                  All Posts &amp; Drafts
                </h2>
                <span className="font-mono text-xs text-ink-muted tabular-nums">
                  ({studioPosts.length})
                </span>
              </div>
              <div className="flex items-center gap-2">
                <Link
                  href="/write"
                  onClick={() => {
                    setCurrentSlug("");
                    setCurrentStatus("draft");
                    setTitle("");
                    setExcerpt("");
                    setContent("");
                    setTags([]);
                    setCoverImage("");
                    setDrawerOpen(false);
                  }}
                  className="rounded-md border border-border-strong px-2.5 py-1 text-xs font-medium text-ink hover:bg-surface-subtle"
                >
                  + New post
                </Link>
                <button
                  type="button"
                  onClick={() => setDrawerOpen(false)}
                  aria-label="Close posts list"
                  className="rounded-md p-1 text-ink-muted hover:text-ink"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>

            {postsLoading ? (
              <p className="py-4 text-sm text-ink-muted">Loading posts…</p>
            ) : studioPosts.length === 0 ? (
              <p className="py-4 text-sm text-ink-muted">No articles yet.</p>
            ) : (
              <div className="divide-y divide-border">
                {studioPosts.map((post) => (
                  <div
                    key={post._id || post.slug}
                    className="flex flex-col gap-2 py-3 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`rounded px-1.5 py-0.5 font-mono text-[10px] font-medium ${
                            post.status === "draft"
                              ? "border border-border-strong bg-surface-subtle text-ink-secondary"
                              : "bg-accent-soft text-accent"
                          }`}
                        >
                          {post.status}
                        </span>
                        <span className="truncate text-sm font-medium text-ink">
                          {post.title}
                        </span>
                      </div>
                      <p className="mt-0.5 font-mono text-xs text-ink-muted tabular-nums">
                        {post.category} · {formatArticleDate(post.publishedAt)} ·{" "}
                        {post.readingTime} min
                      </p>
                    </div>

                    <div className="flex shrink-0 items-center gap-2">
                      <Link
                        href={`/articles/${post.slug}`}
                        className="rounded-md border border-border px-2.5 py-1 text-xs font-medium text-ink-secondary hover:border-border-strong hover:text-ink"
                      >
                        View
                      </Link>
                      <Link
                        href={`/edit/${post.slug}`}
                        onClick={() => setDrawerOpen(false)}
                        className="rounded-md border border-border px-2.5 py-1 text-xs font-medium text-ink-secondary hover:border-border-strong hover:text-ink"
                      >
                        Edit
                      </Link>
                      {confirmDeleteSlug === post.slug ? (
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            disabled={deletingSlug === post.slug}
                            onClick={() => handleDeletePost(post.slug)}
                            className="rounded-md bg-red-600 px-2.5 py-1 text-xs font-medium text-white hover:bg-red-700 disabled:opacity-60"
                          >
                            {deletingSlug === post.slug ? "Deleting…" : "Confirm"}
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteSlug("")}
                            className="rounded-md border border-border px-2 py-1 text-xs text-ink-secondary hover:text-ink"
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteSlug(post.slug)}
                          aria-label={`Delete ${post.title}`}
                          className="inline-flex items-center gap-1 rounded-md border border-border px-2 py-1 text-xs text-ink-muted hover:border-red-300 hover:text-red-600 dark:hover:text-red-400"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Delete</span>
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
      ) : null}

      {/* Main Editor + Preview Workspace */}
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6">
        <div
          className={`grid gap-6 ${
            viewMode === "split" ? "grid-cols-1 lg:grid-cols-2" : "grid-cols-1"
          }`}
        >
          {/* Write Column */}
          {viewMode !== "preview" ? (
            <section
              aria-label="Article editor"
              className="flex flex-col gap-5 rounded-xl border border-border bg-surface p-5 sm:p-6"
            >
              <div>
                <label htmlFor="article-title" className="sr-only">
                  Article title
                </label>
                <textarea
                  id="article-title"
                  rows={2}
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Article title…"
                  className="w-full resize-none border-0 bg-transparent font-serif text-2xl font-medium leading-tight tracking-tight text-ink placeholder:text-ink-muted focus:outline-none sm:text-3xl"
                />
              </div>

              <div>
                <label htmlFor="article-excerpt" className="sr-only">
                  Subtitle or excerpt
                </label>
                <input
                  id="article-excerpt"
                  type="text"
                  value={excerpt}
                  onChange={(e) => setExcerpt(e.target.value)}
                  placeholder="Optional concise summary (auto-generated from body if blank)…"
                  className="w-full border-b border-border bg-transparent pb-3 text-sm text-ink-secondary placeholder:text-ink-muted focus:border-accent focus:outline-none"
                />
              </div>

              {/* Metadata Grid */}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="article-category"
                    className="mb-1 block font-mono text-[11px] text-ink-muted"
                  >
                    Category
                  </label>
                  <select
                    id="article-category"
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="h-9 w-full rounded-lg border border-border-strong bg-bg px-2.5 text-sm text-ink focus:border-accent focus:outline-none"
                  >
                    {ALLOWED_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="article-author"
                    className="mb-1 block font-mono text-[11px] text-ink-muted"
                  >
                    Author
                  </label>
                  <input
                    id="article-author"
                    type="text"
                    value={author}
                    onChange={(e) => setAuthor(e.target.value)}
                    className="h-9 w-full rounded-lg border border-border-strong bg-bg px-2.5 text-sm text-ink focus:border-accent focus:outline-none"
                  />
                </div>
              </div>

              {/* Cover Image Picker, Upload & URL */}
              <div className="rounded-xl border border-border bg-bg p-3.5 sm:p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    <ImagePlus
                      className="h-3.5 w-3.5 text-accent"
                      aria-hidden="true"
                    />
                    <span className="font-mono text-[11px] font-medium text-ink-secondary">
                      Cover Image
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <input
                      ref={coverFileInputRef}
                      type="file"
                      accept="image/png,image/jpeg,image/webp,image/gif,image/avif"
                      onChange={handleCoverFileUpload}
                      className="sr-only"
                      id="studio-cover-upload"
                    />
                    <label
                      htmlFor="studio-cover-upload"
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-border-strong bg-surface px-2.5 py-1 text-xs font-medium text-ink transition-colors hover:border-accent hover:text-accent"
                    >
                      <Upload className="h-3 w-3" aria-hidden="true" />
                      <span>
                        {uploadingCover ? "Uploading…" : "Upload image"}
                      </span>
                    </label>
                    {coverImage.trim() ? (
                      <button
                        type="button"
                        onClick={() => {
                          setCoverImage("");
                          setUploadError("");
                        }}
                        className="rounded-md px-2 py-1 text-xs text-ink-muted transition-colors hover:bg-surface-subtle hover:text-ink"
                      >
                        Reset to auto
                      </button>
                    ) : null}
                  </div>
                </div>

                <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-center">
                  <div className="aspect-[16/10] w-full shrink-0 overflow-hidden rounded-lg border border-border bg-surface-subtle sm:w-36">
                    <CoverImage
                      src={resolvedCoverPreview}
                      fallbackSrc={coverFallbackSrc}
                      alt={title || "Selected cover image"}
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <div className="min-w-0 flex-1 space-y-2">
                    <label htmlFor="article-cover" className="sr-only">
                      Cover Image URL
                    </label>
                    <input
                      id="article-cover"
                      type="text"
                      value={coverImage}
                      onChange={(e) => {
                        setCoverImage(e.target.value);
                        setUploadError("");
                      }}
                      placeholder="Paste image URL (https://… or /images/…) or pick a cover below"
                      className="h-9 w-full rounded-lg border border-border-strong bg-surface px-2.5 text-sm text-ink placeholder:text-ink-muted focus:border-accent focus:outline-none"
                    />
                    <p className="font-mono text-[11px] text-ink-muted">
                      {coverImage.trim()
                        ? "Using custom cover image"
                        : "Auto-assigned editorial cover if left blank"}
                    </p>
                  </div>
                </div>

                {uploadError ? (
                  <p
                    role="alert"
                    className="mt-2.5 rounded-lg border border-red-300 bg-red-50 px-2.5 py-1.5 text-xs text-red-700 dark:border-red-900/60 dark:bg-red-950/30 dark:text-red-300"
                  >
                    {uploadError}
                  </p>
                ) : null}

                <div
                  className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-6"
                  role="group"
                  aria-label="Curated cover presets"
                >
                  {CURATED_COVER_IMAGES.map((preset) => {
                    const isSelected = coverImage.trim() === preset.url;
                    return (
                      <button
                        key={preset.url}
                        type="button"
                        onClick={() => {
                          setCoverImage(preset.url);
                          setUploadError("");
                        }}
                        title={preset.label}
                        aria-pressed={isSelected}
                        className={`group relative aspect-[16/10] overflow-hidden rounded-md border transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
                          isSelected
                            ? "border-accent ring-2 ring-accent/40"
                            : "border-border hover:border-border-strong"
                        }`}
                      >
                        <img
                          src={preset.url}
                          alt={preset.label}
                          className="h-full w-full object-cover"
                        />
                        {isSelected ? (
                          <span className="absolute right-1 top-1 inline-flex h-4 w-4 items-center justify-center rounded-full bg-accent text-white">
                            <Check className="h-2.5 w-2.5" aria-hidden="true" />
                          </span>
                        ) : null}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Tag Chips Input */}
              <div>
                <label
                  htmlFor="article-tags"
                  className="mb-1.5 block font-mono text-[11px] text-ink-muted"
                >
                  Tags (press Enter or comma to add, max 8)
                </label>
                <div className="flex flex-wrap items-center gap-1.5 rounded-lg border border-border-strong bg-bg px-2.5 py-1.5 focus-within:border-accent">
                  {tags.map((tag) => (
                    <span
                      key={tag}
                      className="inline-flex items-center gap-1 rounded-md bg-accent-soft px-2 py-0.5 font-mono text-xs text-accent"
                    >
                      <span>#{tag}</span>
                      <button
                        type="button"
                        onClick={() => removeTag(tag)}
                        aria-label={`Remove tag ${tag}`}
                        className="rounded hover:text-ink"
                      >
                        <X className="h-3 w-3" aria-hidden="true" />
                      </button>
                    </span>
                  ))}
                  <input
                    id="article-tags"
                    type="text"
                    value={tagInput}
                    onChange={(e) => setTagInput(e.target.value)}
                    onKeyDown={handleTagKeyDown}
                    onBlur={() => {
                      if (tagInput.trim()) addTagFromInput();
                    }}
                    placeholder={tags.length === 0 ? "Next.js, Architecture…" : ""}
                    className="min-w-[140px] flex-1 bg-transparent py-0.5 text-sm text-ink placeholder:text-ink-muted focus:outline-none"
                  />
                </div>
              </div>

              {/* Formatting Toolbar */}
              <div className="flex flex-wrap items-center gap-1 border-y border-border py-2">
                <button
                  type="button"
                  onClick={() => insertSnippet("\n## ", "\n", "Section Heading")}
                  title="Insert H2 heading"
                  className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs text-ink-secondary hover:bg-surface-subtle hover:text-ink"
                >
                  <Heading2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>H2</span>
                </button>
                <button
                  type="button"
                  onClick={() => insertSnippet("**", "**", "bold text")}
                  title="Bold"
                  className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs text-ink-secondary hover:bg-surface-subtle hover:text-ink"
                >
                  <Bold className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Bold</span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    insertSnippet(
                      "\n```javascript\n",
                      "\n```\n",
                      "console.log('hello');"
                    )
                  }
                  title="Insert fenced code block"
                  className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs text-ink-secondary hover:bg-surface-subtle hover:text-ink"
                >
                  <Code2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Code</span>
                </button>
                <button
                  type="button"
                  onClick={() => insertSnippet("\n> ", "\n", "Key takeaway")}
                  title="Blockquote"
                  className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs text-ink-secondary hover:bg-surface-subtle hover:text-ink"
                >
                  <Quote className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Quote</span>
                </button>
                <button
                  type="button"
                  onClick={() => insertSnippet("[", "](https://)", "link label")}
                  title="Link"
                  className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs text-ink-secondary hover:bg-surface-subtle hover:text-ink"
                >
                  <Link2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Link</span>
                </button>
              </div>

              {/* Markdown Body Textarea */}
              <div className="flex-1">
                <label htmlFor="article-content" className="sr-only">
                  Article Markdown body
                </label>
                <textarea
                  ref={textareaRef}
                  id="article-content"
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  placeholder="Write your article in Markdown. Use ## for headings and ```language for syntax-highlighted code blocks…"
                  rows={18}
                  className="min-h-[420px] w-full resize-y bg-transparent font-mono text-sm leading-relaxed text-ink placeholder:text-ink-muted focus:outline-none"
                />
              </div>
            </section>
          ) : null}

          {/* Live Rendered Preview Column */}
          {viewMode !== "write" ? (
            <section
              aria-label="Live article preview"
              className={`rounded-xl border border-border bg-surface p-6 sm:p-8 ${
                viewMode === "preview" ? "mx-auto w-full max-w-[72ch]" : ""
              }`}
            >
              <div className="mb-4 flex items-center justify-between border-b border-border pb-3">
                <span className="font-mono text-xs text-ink-muted">
                  Live Preview
                </span>
                <span className="font-mono text-xs text-ink-muted tabular-nums">
                  {category} · {stats.minutes} min read
                </span>
              </div>

              <h2 className="font-serif text-3xl font-medium leading-tight tracking-tight text-ink">
                {title.trim() || "Untitled Article"}
              </h2>

              {excerpt.trim() ? (
                <p className="mt-3 text-base leading-relaxed text-ink-secondary">
                  {excerpt.trim()}
                </p>
              ) : null}

              {tags.length > 0 ? (
                <div className="mt-4 flex flex-wrap gap-1.5">
                  {tags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-md border border-border bg-surface-subtle px-2 py-0.5 font-mono text-[11px] text-ink-secondary"
                    >
                      #{tag}
                    </span>
                  ))}
                </div>
              ) : null}

              <div className="mt-6 aspect-[16/9] overflow-hidden rounded-lg border border-border bg-surface-subtle">
                <CoverImage
                  src={resolvedCoverPreview}
                  fallbackSrc={coverFallbackSrc}
                  alt={title || "Cover preview"}
                  className="h-full w-full object-cover"
                />
              </div>

              <div className="mt-6 border-t border-border pt-6">
                {content.trim() ? (
                  <MarkdownRenderer content={content} />
                ) : (
                  <p className="text-sm text-ink-muted">
                    Start writing Markdown on the left to see the rendered article
                    typography, callouts, and highlighted code blocks here.
                  </p>
                )}
              </div>
            </section>
          ) : null}
        </div>
      </main>
    </div>
  );
}
