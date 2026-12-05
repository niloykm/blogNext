export const DEFAULT_BLOGS = [
  {
    _id: "675100000000000000000001",
    title:
      "Eliminating 504 Timeouts with Cached Mongoose Connections in Next.js 15",
    category: "Technology",
    author: "Niloy Kumar Mohonta",
    authorImg: "/author_img.jpg",
    image: "/images/blogs/serverless-mongoose.png",
    date: "2026-11-28T10:00:00.000Z",
    description: `Serverless functions on Vercel run inside ephemeral Node.js containers that freeze and thaw across requests. When a Next.js App Router route handler fires an unawaited connectDB() at module evaluation time and swallows connection errors, Mongoose leaves command buffering enabled. Every subsequent find() call then hangs silently until the platform kills the invocation with a 504 FUNCTION_INVOCATION_TIMEOUT.

The reliable fix has three parts. First, store both the active Mongoose instance and the in-flight connection promise on globalThis so warm container invocations reuse the existing pool instead of opening duplicate sockets on every request.

Second, disable command buffering (bufferCommands: false) and configure tight selection and socket timeouts (serverSelectionTimeoutMS: 5000, connectTimeoutMS: 5000). Failing fast lets the handler catch connection or credential errors in milliseconds rather than stalling for ten seconds.

Third, always await loadDB() inside each HTTP handler inside a try/catch block—and clear the cached promise whenever a connection attempt rejects so the next request can recover cleanly once credentials or network rules are restored.`,
  },
  {
    _id: "675100000000000000000002",
    title:
      "Moving Thumbnail Uploads Off Local Disk to Cloud Object Storage on Vercel",
    category: "Technology",
    author: "Niloy Kumar Mohonta",
    authorImg: "/author_img.jpg",
    image: "/images/blogs/cloud-object-storage.png",
    date: "2026-11-22T09:30:00.000Z",
    description: `Writing uploaded multipart images to ./public/ via fs.writeFile works during local development, then breaks immediately in production serverless deployments. On Vercel, the deployment filesystem is read-only—every write fails with EROFS, and concatenating user-supplied filenames like image.name into filesystem paths creates a classic path-traversal risk.

Switching to cloud object storage (such as Vercel Blob or Cloudinary) resolves both problems at once. Before uploading, the server inspects the file size and leading magic bytes (JPEG, PNG, GIF, WebP, or AVIF) rather than trusting the client MIME header or filename extension.

Next, the uploader generates an opaque UUID-based storage key so arbitrary filenames never reach storage paths or URLs. In Vercel Blob, put() stores the asset publicly and returns an immutable HTTPS CDN URL; in Cloudinary, a signed server-side upload returns secure_url and public_id for clean lifecycle deletion later.

When an article is deleted, the backend validates the document ID, removes the database record, and invokes the matching remote storage delete API—keeping zero reliance on local disk state.`,
  },
  {
    _id: "675100000000000000000003",
    title:
      "Hardening Next.js App Router Admin Panels and API Routes Against Unauthenticated Access",
    category: "Technology",
    author: "Niloy Kumar Mohonta",
    authorImg: "/author_img.jpg",
    image: "/images/blogs/nextjs-admin-security.png",
    date: "2026-11-16T14:15:00.000Z",
    description: `Leaving /admin/* pages or mutating API routes unauthenticated exposes both editorial controls and subscriber email addresses to anyone who guesses the URL. Even worse, hiding navigation links only in the React UI does nothing against direct curl requests to GET /api/email or DELETE /api/blog.

Defense in depth in Next.js App Router combines three independent layers: Edge Middleware, Server Component layout verification, and handler-level authorization checks.

Signed HttpOnly, SameSite=Lax session cookies issued with Web Crypto HMAC-SHA256 allow Edge Middleware to verify sessions before a protected /admin page or private API route executes. Inside the protected admin layout, calling await cookies() on the server provides a second verification gate before rendering any admin shell.

Finally, every mutating or PII-returning API handler (POST/DELETE /api/blog and GET/DELETE /api/email) independently verifies the session cookie and validates ObjectIds before touching MongoDB, ensuring default-deny protection even if middleware configuration changes.`,
  },
  {
    _id: "675100000000000000000004",
    title:
      "Choosing a Lean Full-Stack Architecture for Early-Stage SaaS Products",
    category: "Startup",
    author: "Niloy Kumar Mohonta",
    authorImg: "/author_img.jpg",
    image: "/images/blogs/lean-mvp-architecture.png",
    date: "2026-11-08T11:45:00.000Z",
    description: `Early-stage products rarely fail because a monolith lacked microservices; they fail because engineering bandwidth got burned maintaining premature infrastructure before validating user demand.

Starting with a unified Next.js App Router codebase keeps UI routes, server-rendered views, and backend API handlers in one deployable unit. Shared validation schemas and clean service boundaries inside lib/ give you modularity without cross-repo coordination overhead.

Keep transport thin: route handlers should parse and authenticate requests, delegate business logic to small single-purpose modules, and rely on explicit data contracts. When storage or database dependencies outgrow initial limits, those clean internal interfaces make swapping providers straightforward without rewriting React components.`,
  },
  {
    _id: "675100000000000000000005",
    title:
      "Pre-Launch Security and Performance Checklist for Full-Stack Web Apps",
    category: "Startup",
    author: "Niloy Kumar Mohonta",
    authorImg: "/author_img.jpg",
    image: "/images/blogs/prelaunch-audit-checklist.png",
    date: "2026-10-30T16:20:00.000Z",
    description: `Shipping fast does not mean shipping fragile code. Before sharing a production URL on a portfolio or sending traffic to a launch page, a focused 30-minute audit catches the issues users hit first.

Start with API reliability and security: verify every public GET endpoint responds under half a second, check that admin routes return 401/307 without a valid session, validate all user inputs on the server, and ensure error boundaries never leak stack traces or leave unhandled promise rejections in the browser.

Next, inspect real browser rendering across desktop (1440x900) and mobile (390x844) viewports. Confirm zero broken images, zero horizontal overflow (scrollWidth === innerWidth), accessible labels on every form field, accurate Open Graph metadata (including og:image), and clean external links with rel="noopener noreferrer".`,
  },
  {
    _id: "675100000000000000000006",
    title: "Building Sustainable Deep-Work Routines as a Full-Stack Engineer",
    category: "Lifestyle",
    author: "Niloy Kumar Mohonta",
    authorImg: "/author_img.jpg",
    image: "/images/blogs/sustainable-engineering-focus.png",
    date: "2026-10-19T08:30:00.000Z",
    description: `Context switching between debugging production APIs, polishing UI responsiveness, and reading documentation drains mental energy faster than almost any single hard problem.

Structuring the day around two uninterrupted 90-minute focus blocks—with notifications paused and a single clear vertical slice defined beforehand—consistently produces cleaner architecture and fewer regressions than fragmented eight-hour sprints.

Pair deep implementation blocks with explicit verification rituals: run lint, production build, and browser checks before wrapping up a session, and write down the exact next step in plain notes so tomorrow's restart takes seconds instead of thirty minutes of re-reading.`,
  },
];
