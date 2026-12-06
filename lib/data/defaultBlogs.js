import { calculateReadingTime } from "../utils/articleUtils.js";

const RAW_DEFAULT_BLOGS = [
  {
    _id: "675100000000000000000001",
    slug: "eliminating-504-timeouts-cached-mongoose-nextjs-15",
    title:
      "Eliminating 504 Timeouts with Cached Mongoose Connections in Next.js 15",
    category: "Engineering",
    tags: ["nextjs", "mongodb", "serverless"],
    status: "published",
    author: "Niloy Kumar Mohonta",
    authorImg: "/author_img.jpg",
    coverImage: "/images/blogs/serverless-mongoose.png",
    publishedAt: "2026-11-28T10:00:00.000Z",
    excerpt:
      "Why unawaited database connects stall serverless route handlers—and the globalThis cache + fast-fail pattern that keeps cold starts predictable.",
    content: `Serverless functions on Vercel run inside ephemeral Node.js containers that freeze and thaw across requests. When a Next.js App Router route handler fires an unawaited \`connectDB()\` at module evaluation time and swallows connection errors, Mongoose leaves command buffering enabled. Every subsequent \`find()\` call then hangs silently until the platform kills the invocation with a \`504 FUNCTION_INVOCATION_TIMEOUT\`.

## Why Cold Starts Hang Silently

By default, Mongoose queues operations internally when \`bufferCommands\` is \`true\`. If your database credentials expire, an IP allowlist drops packets, or a container freezes mid-handshake, the driver neither throws immediately nor surfaces the underlying socket failure.

> Fail fast at the transport boundary. A 3-second error you can catch and fall back from is infinitely better than a 10-second platform timeout.

## The Three-Part Fix

### 1. Cache the Connection Promise on \`globalThis\`

Store both the resolved Mongoose instance and the in-flight promise on \`globalThis\`. Warm invocations reuse the existing socket pool instead of opening duplicate connections on every request.

\`\`\`javascript
import mongoose from "mongoose";

const globalForMongoose = globalThis;
if (!globalForMongoose.__mongooseCache) {
  globalForMongoose.__mongooseCache = { conn: null, promise: null };
}

export async function connectDB() {
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error("MONGODB_URI is not configured.");

  const cache = globalForMongoose.__mongooseCache;
  if (cache.conn && mongoose.connection.readyState === 1) {
    return cache.conn;
  }

  // Reset stale cache if the socket dropped between container freezes
  if (cache.conn && mongoose.connection.readyState !== 1) {
    cache.conn = null;
    cache.promise = null;
  }

  if (!cache.promise) {
    cache.promise = mongoose
      .connect(uri, {
        bufferCommands: false,
        serverSelectionTimeoutMS: 3000,
        connectTimeoutMS: 3000,
        socketTimeoutMS: 8000,
        maxPoolSize: 10,
      })
      .then((instance) => {
        cache.conn = instance;
        return instance;
      })
      .catch((err) => {
        cache.promise = null;
        cache.conn = null;
        throw err;
      });
  }

  return cache.promise;
}
\`\`\`

### 2. Clear Stale Promises on Disconnect

Notice the \`readyState !== 1\` guard above. If a container thaws with a severed TCP socket, keeping an old resolved \`cache.promise\` causes every future request to return a dead connection. Always verify \`readyState === 1\` before returning \`cache.conn\`.

### 3. Await Inside Each Handler

Never rely on top-level side effects. Always \`await connectDB()\` inside a \`try/catch\` block within each Route Handler or Server Component, and provide a deterministic fallback or \`503\` error payload when upstream storage is unreachable.`,
  },
  {
    _id: "675100000000000000000002",
    slug: "moving-thumbnail-uploads-off-local-disk-vercel",
    title:
      "Moving Thumbnail Uploads Off Local Disk to Cloud Object Storage on Vercel",
    category: "Architecture",
    tags: ["vercel", "storage", "security"],
    status: "published",
    author: "Niloy Kumar Mohonta",
    authorImg: "/author_img.jpg",
    coverImage: "/images/blogs/cloud-object-storage.png",
    publishedAt: "2026-11-22T09:30:00.000Z",
    excerpt:
      "Local fs.writeFile breaks on read-only serverless filesystems. Here is how magic-byte validation and UUID object keys keep uploads portable and safe.",
    content: `Writing uploaded multipart images to \`./public/\` via \`fs.writeFile\` works during local development, then breaks immediately in production serverless deployments. On Vercel, the deployment filesystem is read-only—every write fails with \`EROFS\`, and concatenating user-supplied filenames like \`image.name\` into filesystem paths creates a classic path-traversal risk.

## Never Trust Client MIME Headers

A browser's \`file.type\` string comes directly from the client and can be forged in one line of \`curl\`. Before forwarding any binary payload to Vercel Blob or Cloudinary, inspect the leading magic bytes directly on the server.

\`\`\`javascript
const MAGIC_SIGNATURES = [
  { mime: "image/png", check: (b) => b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47 },
  { mime: "image/jpeg", check: (b) => b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff },
  { mime: "image/webp", check: (b) => b.subarray(0, 4).toString() === "RIFF" && b.subarray(8, 12).toString() === "WEBP" },
];

export function detectImageMime(buffer) {
  if (!buffer || buffer.length < 12) return null;
  const match = MAGIC_SIGNATURES.find((sig) => sig.check(buffer));
  return match ? match.mime : null;
}
\`\`\`

## Opaque Keys & Optional Covers

### Generate UUID Storage Keys

Never persist raw user filenames. Generate a \`crypto.randomUUID()\` key paired with the server-verified extension so arbitrary paths never touch object storage or CDN URLs.

### Make Media Storage Optional for Text-First Publishing

For engineering essays, requiring an uploaded thumbnail image blocks quick notes whenever cloud credentials aren't configured. Supporting clean typographic article headers alongside optional cover URLs or cloud uploads ensures publishing never stalls on external storage keys.`,
  },
  {
    _id: "675100000000000000000003",
    slug: "hardening-nextjs-app-router-admin-panels",
    title:
      "Hardening Next.js App Router Admin Panels Against Unauthenticated Access",
    category: "Engineering",
    tags: ["auth", "middleware", "nextjs"],
    status: "published",
    author: "Niloy Kumar Mohonta",
    authorImg: "/author_img.jpg",
    coverImage: "/images/blogs/nextjs-admin-security.png",
    publishedAt: "2026-11-16T14:15:00.000Z",
    excerpt:
      "Hiding links in React does not protect your API. Combine Edge Middleware, Server Component gates, and handler-level HMAC checks.",
    content: `Leaving \`/admin/*\` pages or mutating API routes unauthenticated exposes both editorial controls and subscriber email addresses to anyone who guesses the URL. Even worse, hiding navigation links only in the React UI does nothing against direct \`curl\` requests to \`GET /api/email\` or \`DELETE /api/blog\`.

## Three Independent Layers of Defense

Defense in depth in Next.js App Router relies on three separate verification points so no single misconfiguration opens an unauthenticated hole:

1. **Edge Middleware** intercepts \`/admin/*\` and non-public API methods before route code executes.
2. **Server Component Layouts** call \`await cookies()\` and verify the session token on the server before streaming any admin shell.
3. **API Route Handlers** re-verify the session and validate request payloads with \`zod\` before touching persistence.

\`\`\`javascript
export async function verifySessionCookie() {
  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_SESSION_COOKIE)?.value;
  if (!token) return null;
  return verifySessionToken(token);
}
\`\`\`

## Timing-Safe Credential Comparison

Never compare passwords or API keys with \`===\`, which leaks prefix length via timing differences. Hash both inputs with SHA-256 and compare fixed-length digests with \`crypto.timingSafeEqual()\`.

> Never ship hardcoded fallback passwords in source code. If \`ADMIN_PASSWORD\` or \`ADMIN_SESSION_SECRET\` is unset, fail closed with HTTP \`503\`.`,
  },
  {
    _id: "675100000000000000000004",
    slug: "lean-full-stack-architecture-early-stage-saas",
    title: "Choosing a Lean Full-Stack Architecture for Early-Stage SaaS",
    category: "Startup",
    tags: ["architecture", "saas", "nextjs"],
    status: "published",
    author: "Niloy Kumar Mohonta",
    authorImg: "/author_img.jpg",
    coverImage: "/images/blogs/lean-mvp-architecture.png",
    publishedAt: "2026-11-08T11:45:00.000Z",
    excerpt:
      "Early-stage products rarely fail because a monolith lacked microservices; they fail when engineering bandwidth burns on premature infrastructure.",
    content: `Early-stage products rarely fail because a monolith lacked microservices; they fail because engineering bandwidth got burned maintaining premature infrastructure before validating user demand.

## Keep Transport Thin, Keep Boundaries Clean

Starting with a unified Next.js App Router codebase keeps Server Components, interactive islands, and API handlers in one deployable unit. The trick to keeping a monolith clean as it grows is maintaining strict layer separation inside \`lib/\`:

- **Transport (\`app/api/*\`):** Parse request parameters, enforce auth, validate input schemas, and map domain errors to clean HTTP status codes.
- **Repository (\`lib/repositories/*\`):** Encapsulate persistence behind a uniform contract so swapping MongoDB for Postgres or local storage never touches UI components.
- **Domain Utilities (\`lib/utils/*\`):** Pure functions for slug generation, reading time, excerpt extraction, and heading parsing.

## Dual-Mode Persistence for Zero-Friction Local Dev

When a repository exposes clean async methods like \`listArticles()\` and \`createArticle()\`, supporting a crash-safe local JSON store whenever cloud database credentials are offline takes fewer than sixty lines—and guarantees contributors can clone, run, and publish locally in seconds.`,
  },
  {
    _id: "675100000000000000000005",
    slug: "pre-launch-security-performance-checklist-web-apps",
    title: "Pre-Launch Security and Performance Checklist for Full-Stack Web Apps",
    category: "Startup",
    tags: ["qa", "performance", "security"],
    status: "published",
    author: "Niloy Kumar Mohonta",
    authorImg: "/author_img.jpg",
    coverImage: "/images/blogs/prelaunch-audit-checklist.png",
    publishedAt: "2026-10-30T16:20:00.000Z",
    excerpt:
      "A focused 30-minute pre-ship audit across SSR metadata, boundary validation, mobile overflow, and reduced-motion ergonomics.",
    content: `Shipping fast does not mean shipping fragile code. Before sharing a production URL on a portfolio or sending traffic to a launch page, a focused 30-minute audit catches the issues real readers notice immediately.

## API & Security Verification

- Confirm every public \`GET\` route projects only the fields needed for list views instead of shipping full article bodies over the wire.
- Verify protected mutations return \`401\` without a valid session cookie and validate payloads with strict schema bounds.
- Sanitize rendered Markdown via \`rehype-sanitize\` so user-authored content can never inject executable \`<script>\` tags or unsafe \`javascript:\` URLs.

## Browser & Editorial Craft Verification

\`\`\`bash
npm run lint && npm run build
\`\`\`

After the production build passes, inspect desktop (\`1440x900\`) and mobile (\`390x844\`) viewports in a real browser:

1. Check zero console errors, zero hydration mismatches, and zero broken images.
2. Verify \`document.documentElement.scrollWidth <= window.innerWidth\` on every route.
3. Test keyboard focus rings, \`prefers-reduced-motion\` behavior, and URL query synchronization on shareable filter links.`,
  },
  {
    _id: "675100000000000000000006",
    slug: "sustainable-deep-work-routines-full-stack-engineer",
    title: "Building Sustainable Deep-Work Routines as a Full-Stack Engineer",
    category: "Workflow",
    tags: ["workflow", "engineering", "writing"],
    status: "published",
    author: "Niloy Kumar Mohonta",
    authorImg: "/author_img.jpg",
    coverImage: "/images/blogs/sustainable-engineering-focus.png",
    publishedAt: "2026-10-19T08:30:00.000Z",
    excerpt:
      "Structuring the day around two uninterrupted 90-minute focus blocks with explicit end-of-session verification rituals.",
    content: `Context switching between debugging production APIs, polishing UI responsiveness, and reading documentation drains mental energy faster than almost any single hard problem.

## Two Uninterrupted 90-Minute Blocks

Structuring the day around two uninterrupted 90-minute focus blocks—with notifications paused and a single clear vertical slice defined beforehand—consistently produces cleaner architecture and fewer regressions than fragmented eight-hour sprints.

### Define the Slice Before Opening the Editor

Before writing a line of code, write down:

- What exact user flow changes today?
- Which boundary contract or schema owns the data?
- What single command or browser check proves it works?

## End-of-Session Verification Rituals

Pair deep implementation blocks with explicit verification rituals: run \`lint\`, production \`build\`, and a quick browser pass before wrapping up a session, and leave a plain one-line note describing the next step so tomorrow's restart takes seconds instead of thirty minutes of re-reading.`,
  },
];

export const DEFAULT_BLOGS = RAW_DEFAULT_BLOGS.map((entry) => ({
  ...entry,
  description: entry.content,
  image: entry.coverImage,
  imagePublicId: "",
  storageProvider: "",
  readingTime: calculateReadingTime(entry.content),
  date: entry.publishedAt,
  createdAt: entry.publishedAt,
  updatedAt: entry.publishedAt,
}));
