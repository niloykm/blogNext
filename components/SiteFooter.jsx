import Link from "next/link";

export default function SiteFooter() {
  const year = 2026;

  return (
    <footer className="border-t border-border bg-surface-subtle/50">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-5 py-10 sm:flex-row sm:items-center sm:justify-between sm:px-8">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2">
            <span className="font-serif text-lg font-medium tracking-tight text-ink">
              blogger
            </span>
            <span className="font-mono text-xs text-ink-muted">
              / niloy.dev
            </span>
          </div>
          <p className="text-sm text-ink-secondary">
            Engineering notes on Next.js, backend systems, and resilient web craft.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-ink-secondary">
          <Link
            href="/#articles"
            className="transition-colors duration-200 hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded"
          >
            Articles
          </Link>
          <Link
            href="/write"
            className="transition-colors duration-200 hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded"
          >
            Studio
          </Link>
          <Link
            href="/admin"
            className="transition-colors duration-200 hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded"
          >
            Admin
          </Link>
          <a
            href="https://github.com/niloykumarmohonta"
            target="_blank"
            rel="noopener noreferrer"
            className="transition-colors duration-200 hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded"
          >
            GitHub
          </a>
          <span className="font-mono text-xs text-ink-muted">
            © {year} Niloy Kumar Mohonta
          </span>
        </div>
      </div>
    </footer>
  );
}
