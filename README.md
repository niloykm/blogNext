# Nil's Tech Blog

A full-stack engineering blog and editorial publishing platform built with Next.js 15 App Router, MongoDB/Mongoose, cloud object storage, and a server-authenticated admin dashboard.

- **Live Site:** [https://blog-next-kappa-five.vercel.app/](https://blog-next-kappa-five.vercel.app/)
- **Author Portfolio:** [https://niloykm.vercel.app/](https://niloykm.vercel.app/)

## Features

- **Editorial Article Feed:** Category filtering (`All`, `Technology`, `Startup`, `Lifestyle`), dedicated `/blogs/[id]` reading routes, responsive mobile/desktop layout, and Open Graph metadata (`/og-image.png`).
- **Resilient Serverless Database Layer:** Cached Mongoose connection pooling (`globalThis.__mongooseCache`), `bufferCommands: false`, 5s selection/connection timeouts, and graceful fallback articles when the database is empty or temporarily unreachable.
- **Cloud Object Storage Uploads:** Validates uploaded image magic bytes and file size (max 5 MB) and stores thumbnails in **Vercel Blob** (`BLOB_READ_WRITE_TOKEN`) or **Cloudinary** (`CLOUDINARY_*`) instead of the read-only local filesystem.
- **Server-Side Admin Authentication:** `/admin/*`, `POST/DELETE /api/blog`, and `GET/DELETE /api/email` are gated behind HMAC-SHA256 signed `HttpOnly` session cookies (`nils_blog_admin_session`) enforced in Edge Middleware, the protected Server Component layout, and each API handler.
- **Newsletter Subscriptions:** Public `POST /api/email` endpoint with server-side validation, deduplication, and accessible form controls.

## Tech Stack

- **Framework:** Next.js 15 (App Router), React 19, Tailwind CSS
- **Database:** MongoDB with Mongoose 8
- **Media Storage:** `@vercel/blob` or Cloudinary REST upload
- **Notifications & HTTP:** `axios`, `react-toastify`

## Environment Variables

Copy `.env.example` to `.env.local` and configure:

| Variable | Required | Description |
| --- | --- | --- |
| `MONGODB_URI` | Yes | MongoDB connection string (`mongodb+srv://...`) |
| `ADMIN_USERNAME` | Optional | Admin login username (defaults to `admin`) |
| `ADMIN_PASSWORD` | Yes (for admin) | Admin login password |
| `ADMIN_SESSION_SECRET` | Yes (for admin) | Random secret (>= 16 chars) for HMAC-SHA256 session cookies |
| `BLOB_READ_WRITE_TOKEN` | Yes (or Cloudinary) | Vercel Blob read-write token for thumbnail uploads |
| `CLOUDINARY_CLOUD_NAME` | Alternative | Cloudinary cloud name |
| `CLOUDINARY_API_KEY` | Alternative | Cloudinary API key |
| `CLOUDINARY_API_SECRET` | Alternative | Cloudinary API secret |
| `NEXT_PUBLIC_SITE_URL` | Optional | Canonical site URL for Open Graph metadata |

## Local Development

```bash
npm install
npm run seed   # Idempotently seeds 6 curated technical articles into MongoDB
npm run dev
```

## Scripts

- `npm run dev` — Start the Next.js development server
- `npm run build` — Build the production application
- `npm run start` — Serve the production build
- `npm run lint` — Run ESLint across the repository
- `npm run seed` — Idempotently populate MongoDB with curated technical articles

## API Endpoints

| Method & Path | Access | Description |
| --- | --- | --- |
| `GET /api/blog` | Public | List articles or fetch a single article by `?id=` |
| `POST /api/blog` | Admin | Create an article and upload its thumbnail to cloud storage |
| `DELETE /api/blog?id=` | Admin | Delete an article and remove its cloud thumbnail |
| `POST /api/email` | Public | Subscribe an email address to the newsletter |
| `GET /api/email` | Admin | List newsletter subscriber emails |
| `DELETE /api/email?id=` | Admin | Remove a subscriber record |
| `POST /api/admin/login` | Public | Authenticate admin user and set `HttpOnly` session cookie |
| `POST /api/admin/logout` | Public | Clear the admin session cookie |
| `GET /api/admin/session` | Authenticated | Verify current admin session status |
