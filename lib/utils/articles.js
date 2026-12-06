import { z } from "zod";

export const ALLOWED_CATEGORIES = [
  "Technology",
  "Engineering",
  "Architecture",
  "Startup",
  "Design",
  "Lifestyle",
  "Workflow",
];

export const ARTICLE_CATEGORIES = ALLOWED_CATEGORIES;
export const ARTICLE_STATUSES = ["draft", "published"];

export const CURATED_COVER_IMAGES = [
  {
    url: "/images/blogs/serverless-mongoose.png",
    label: "Serverless & Database",
  },
  {
    url: "/images/blogs/cloud-object-storage.png",
    label: "Cloud Storage & Media",
  },
  {
    url: "/images/blogs/nextjs-admin-security.png",
    label: "Security & Auth",
  },
  {
    url: "/images/blogs/lean-mvp-architecture.png",
    label: "Lean Architecture",
  },
  {
    url: "/images/blogs/prelaunch-audit-checklist.png",
    label: "Launch & QA",
  },
  {
    url: "/images/blogs/sustainable-engineering-focus.png",
    label: "Deep Work & Craft",
  },
];

export const DEFAULT_COVER_BY_SLUG = {
  "eliminating-504-timeouts-cached-mongoose-nextjs-15":
    "/images/blogs/serverless-mongoose.png",
  "moving-thumbnail-uploads-off-local-disk-vercel":
    "/images/blogs/cloud-object-storage.png",
  "hardening-nextjs-app-router-admin-panels":
    "/images/blogs/nextjs-admin-security.png",
  "lean-full-stack-architecture-early-stage-saas":
    "/images/blogs/lean-mvp-architecture.png",
  "pre-launch-security-performance-checklist-web-apps":
    "/images/blogs/prelaunch-audit-checklist.png",
  "sustainable-deep-work-routines-full-stack-engineer":
    "/images/blogs/sustainable-engineering-focus.png",
};

export function getFallbackCoverImage(seed = "") {
  const input = String(seed || "default").trim() || "default";
  let hash = 0;
  for (let i = 0; i < input.length; i += 1) {
    hash = (hash * 31 + input.charCodeAt(i)) >>> 0;
  }
  return CURATED_COVER_IMAGES[hash % CURATED_COVER_IMAGES.length].url;
}

export function resolveArticleCoverImage(article) {
  const rawCover = String(article?.coverImage ?? article?.image ?? "").trim();
  if (rawCover && isSafeCoverImageUrl(rawCover)) {
    return rawCover;
  }
  const slugKey = String(article?.slug || "").trim().toLowerCase();
  if (slugKey && DEFAULT_COVER_BY_SLUG[slugKey]) {
    return DEFAULT_COVER_BY_SLUG[slugKey];
  }
  return getFallbackCoverImage(
    article?.slug || article?.title || article?.category || "default"
  );
}

export function slugify(input) {
  const base = String(input || "")
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/['’"]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 90);
  return base || "untitled-article";
}

export function createHeadingSlugger() {
  const seen = new Map();
  return function nextSlug(rawText) {
    const base = slugify(rawText);
    const count = seen.get(base) || 0;
    seen.set(base, count + 1);
    return count === 0 ? base : `${base}-${count + 1}`;
  };
}

export function stripMarkdown(markdown) {
  if (typeof markdown !== "string") {
    return "";
  }
  return markdown
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/`([^`]+)`/g, "$1")
    .replace(/!\[[^\]]*\]\([^)]*\)/g, " ")
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/^#{1,6}\s+/gm, "")
    .replace(/^>\s?/gm, "")
    .replace(/[*_~]{1,3}([^*_~]+)[*_~]{1,3}/g, "$1")
    .replace(/[-*_]{3,}/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function calculateReadingTime(markdown) {
  const plain = stripMarkdown(markdown);
  if (!plain) {
    return 1;
  }
  const words = plain.split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(words / 220));
}

export function deriveExcerpt(excerpt, content, maxLength = 180) {
  const cleaned = typeof excerpt === "string" ? excerpt.trim() : "";
  if (cleaned) {
    return cleaned;
  }
  const plain = stripMarkdown(content);
  if (plain.length <= maxLength) {
    return plain;
  }
  const sliced = plain.slice(0, maxLength);
  const lastSpace = sliced.lastIndexOf(" ");
  const boundary =
    lastSpace > maxLength * 0.6 ? sliced.slice(0, lastSpace) : sliced;
  return `${boundary.replace(/[.,;:!?-]+$/, "")}…`;
}

export function extractExcerpt(markdown, maxLen = 180) {
  return deriveExcerpt("", markdown, maxLen);
}

export function extractHeadings(markdown) {
  if (typeof markdown !== "string" || !markdown.trim()) {
    return [];
  }
  const nextSlug = createHeadingSlugger();
  const headings = [];
  const lines = markdown.split(/\r?\n/);
  let inCodeFence = false;

  for (const line of lines) {
    const trimmed = line.trim();
    if (/^(`{3,}|~{3,})/.test(trimmed)) {
      inCodeFence = !inCodeFence;
      continue;
    }
    if (inCodeFence) {
      continue;
    }
    const match = trimmed.match(/^(#{2,3})\s+(.+?)\s*#*$/);
    if (!match) {
      continue;
    }
    const level = match[1].length;
    const text = stripMarkdown(match[2]).trim();
    if (!text) {
      continue;
    }
    headings.push({
      id: nextSlug(text),
      text,
      level,
    });
  }

  return headings;
}

const UTC_MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

export function formatArticleDate(value) {
  if (!value) {
    return "";
  }
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) {
    return "";
  }
  const month = UTC_MONTHS[date.getUTCMonth()];
  const day = date.getUTCDate();
  const year = date.getUTCFullYear();
  return `${month} ${day}, ${year}`;
}

export const formatDate = formatArticleDate;

export function normalizeTags(rawTags) {
  const arr = Array.isArray(rawTags)
    ? rawTags
    : typeof rawTags === "string"
      ? rawTags.split(",")
      : [];

  const seen = new Set();
  const normalized = [];

  for (const item of arr) {
    const tag = String(item || "")
      .trim()
      .replace(/^#+/, "")
      .replace(/\s+/g, " ")
      .slice(0, 32);
    if (!tag) {
      continue;
    }
    const key = tag.toLowerCase();
    if (seen.has(key)) {
      continue;
    }
    seen.add(key);
    normalized.push(tag);
    if (normalized.length >= 8) {
      break;
    }
  }

  return normalized;
}

export function isSafeCoverImageUrl(value) {
  if (value === undefined || value === null) {
    return true;
  }
  const trimmed = String(value).trim();
  if (!trimmed) {
    return true;
  }
  if (trimmed.startsWith("/") && !trimmed.startsWith("//")) {
    return true;
  }
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

const coverImageBaseSchema = z
  .string()
  .trim()
  .max(1000, "Cover image URL is too long.")
  .refine(isSafeCoverImageUrl, {
    message: "Cover image must be a relative path or an http(s) URL.",
  });

export const createArticleSchema = z.object({
  title: z
    .string({ error: "Title is required." })
    .trim()
    .min(3, "Title must be at least 3 characters.")
    .max(160, "Title must be at most 160 characters."),
  excerpt: z
    .string()
    .trim()
    .max(400, "Excerpt must be at most 400 characters.")
    .optional()
    .default(""),
  content: z
    .string({ error: "Article content is required." })
    .trim()
    .min(20, "Article content must be at least 20 characters.")
    .max(100000, "Article content exceeds the 100,000 character limit."),
  category: z
    .string()
    .trim()
    .refine((val) => ALLOWED_CATEGORIES.includes(val), {
      message: `Category must be one of: ${ALLOWED_CATEGORIES.join(", ")}.`,
    })
    .default("Technology"),
  tags: z
    .union([z.array(z.string()), z.string()])
    .optional()
    .transform((val) => normalizeTags(val)),
  coverImage: coverImageBaseSchema.optional().default(""),
  author: z
    .string()
    .trim()
    .min(2, "Author name must be at least 2 characters.")
    .max(80, "Author name must be at most 80 characters.")
    .optional()
    .default("Niloy Kumar Mohonta"),
  status: z.enum(ARTICLE_STATUSES).optional().default("published"),
});

export const updateArticleSchema = z
  .object({
    title: z
      .string()
      .trim()
      .min(3, "Title must be at least 3 characters.")
      .max(160, "Title must be at most 160 characters.")
      .optional(),
    excerpt: z
      .string()
      .trim()
      .max(400, "Excerpt must be at most 400 characters.")
      .optional(),
    content: z
      .string()
      .trim()
      .min(20, "Article content must be at least 20 characters.")
      .max(100000, "Article content exceeds the 100,000 character limit.")
      .optional(),
    category: z
      .string()
      .trim()
      .refine((val) => ALLOWED_CATEGORIES.includes(val), {
        message: `Category must be one of: ${ALLOWED_CATEGORIES.join(", ")}.`,
      })
      .optional(),
    tags: z
      .union([z.array(z.string()), z.string()])
      .optional()
      .transform((val) => (val === undefined ? undefined : normalizeTags(val))),
    coverImage: coverImageBaseSchema.optional(),
    author: z
      .string()
      .trim()
      .min(2, "Author name must be at least 2 characters.")
      .max(80, "Author name must be at most 80 characters.")
      .optional(),
    status: z.enum(ARTICLE_STATUSES).optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field must be provided to update.",
  });

export const articleCreateSchema = createArticleSchema;
export const articleUpdateSchema = updateArticleSchema;
