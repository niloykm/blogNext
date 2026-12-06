import { PenLine } from "lucide-react";
import Link from "next/link";
import ThemeToggle from "./ThemeToggle";

export default function SiteHeader({ activeRoute = "home" }) {
  return (
    <header className="sticky top-0 z-40 h-14 border-b border-border bg-bg/90 backdrop-blur-md">
      <div className="mx-auto flex h-full max-w-6xl items-center justify-between gap-4 px-5 sm:px-8">
        <Link
          href="/"
          className="group inline-flex items-center gap-2.5 text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded-md px-1 -ml-1"
        >
          <span
            aria-hidden="true"
            className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-border-strong bg-surface text-ink transition-colors duration-200 group-hover:border-accent"
          >
            <svg
              viewBox="0 0 20 20"
              fill="none"
              className="h-4 w-4"
              aria-hidden="true"
            >
              <circle
                cx="10"
                cy="10"
                r="6.5"
                stroke="currentColor"
                strokeWidth="1.6"
              />
              <circle cx="10" cy="10" r="2.2" fill="var(--accent)" />
            </svg>
          </span>
          <span className="font-serif text-xl font-medium tracking-tight">
            blogger
          </span>
        </Link>

        <nav
          aria-label="Primary navigation"
          className="flex items-center gap-2 sm:gap-3"
        >
          <Link
            href="/#articles"
            className={`rounded-lg px-2.5 py-1.5 text-sm font-medium transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
              activeRoute === "articles"
                ? "text-ink bg-surface-subtle"
                : "text-ink-secondary hover:text-ink hover:bg-surface-subtle"
            }`}
          >
            Articles
          </Link>

          <Link
            href="/write"
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-sm font-medium transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
              activeRoute === "write"
                ? "border-accent bg-accent text-white"
                : "border-border-strong bg-surface text-ink hover:border-ink/40 hover:bg-surface-subtle"
            }`}
          >
            <PenLine className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
            <span>Write</span>
          </Link>

          <ThemeToggle />
        </nav>
      </div>
    </header>
  );
}
