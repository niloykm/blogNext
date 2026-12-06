import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import SiteFooter from "@/components/SiteFooter";
import SiteHeader from "@/components/SiteHeader";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col bg-bg text-ink">
      <SiteHeader />
      <main className="flex flex-1 items-center justify-center px-5 py-16">
        <div className="max-w-md text-center">
          <p className="font-mono text-xs text-accent">404</p>
          <h1 className="mt-2 font-serif text-3xl font-medium tracking-tight text-ink">
            Article not found
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-ink-secondary">
            The essay or route you requested does not exist or may have been
            unpublished.
          </p>
          <div className="mt-6 flex items-center justify-center gap-3">
            <Link
              href="/#articles"
              className="inline-flex items-center gap-1.5 rounded-lg bg-ink px-4 py-2 text-sm font-medium text-bg transition-colors hover:bg-accent hover:text-white"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>Browse articles</span>
            </Link>
          </div>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
