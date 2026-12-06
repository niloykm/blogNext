import crypto from "crypto";
import fs from "fs/promises";
import path from "path";
import mongoose from "mongoose";
import { connectDB } from "@/lib/config/db";
import { DEFAULT_BLOGS } from "@/lib/data/defaultBlogs";
import BlogModel from "@/lib/models/BlogModel";
import { deleteBlogThumbnail } from "@/lib/storage/mediaStorage";
import {
  calculateReadingTime,
  deriveExcerpt,
  normalizeTags,
  resolveArticleCoverImage,
  slugify,
} from "@/lib/utils/articles";

const PRIMARY_JSON_PATH = path.join(process.cwd(), "data", "articles.json");
const TMP_JSON_PATH = "/tmp/blog-next-articles.json";

export class ArticleConflictError extends Error {
  constructor(message = "Article conflict.") {
    super(message);
    this.name = "ArticleConflictError";
  }
}

export class PersistenceUnavailableError extends Error {
  constructor(message = "Persistence store unavailable.") {
    super(message);
    this.name = "PersistenceUnavailableError";
  }
}

const globalStore = globalThis;
if (!globalStore.__articleWriteQueue) {
  globalStore.__articleWriteQueue = Promise.resolve();
}

function enqueueFileWrite(task) {
  const next = globalStore.__articleWriteQueue.then(task, task);
  globalStore.__articleWriteQueue = next.catch(() => {});
  return next;
}

function toIsoDate(value, fallbackIso) {
  if (!value) {
    return fallbackIso;
  }
  const date = value instanceof Date ? value : new Date(value);
  return Number.isNaN(date.getTime()) ? fallbackIso : date.toISOString();
}

export function normalizeArticleRecord(doc) {
  const nowIso = new Date().toISOString();
  const content = String(doc?.content || doc?.description || "").trim();
  const title = String(doc?.title || "Untitled Article").trim();
  const slug = String(doc?.slug || slugify(title || "untitled"));
  const category = String(doc?.category || "Technology").trim();
  const publishedAt = toIsoDate(
    doc?.publishedAt || doc?.date || doc?.createdAt,
    nowIso
  );
  const coverImage = resolveArticleCoverImage({
    slug,
    title,
    category,
    coverImage: doc?.coverImage,
    image: doc?.image,
  });
  const authorImgRaw = String(doc?.authorImg || "").trim();
  const authorImg =
    !authorImgRaw || authorImgRaw === "/author_img.png"
      ? "/author_img.jpg"
      : authorImgRaw;

  return {
    _id: String(doc?._id || crypto.randomBytes(12).toString("hex")),
    slug,
    title,
    excerpt: deriveExcerpt(doc?.excerpt, content),
    content,
    description: content,
    category,
    tags: normalizeTags(doc?.tags || []),
    status: doc?.status === "draft" ? "draft" : "published",
    readingTime:
      typeof doc?.readingTime === "number" && doc.readingTime >= 1
        ? doc.readingTime
        : calculateReadingTime(content),
    author: String(doc?.author || "Niloy Kumar Mohonta").trim(),
    authorImg,
    coverImage,
    image: coverImage,
    imagePublicId: String(doc?.imagePublicId || ""),
    storageProvider: String(doc?.storageProvider || ""),
    publishedAt,
    date: publishedAt,
    createdAt: toIsoDate(doc?.createdAt, publishedAt),
    updatedAt: toIsoDate(doc?.updatedAt, publishedAt),
  };
}

async function findMongoDocBySlugOrId(key) {
  const query = mongoose.Types.ObjectId.isValid(key)
    ? { $or: [{ slug: key.toLowerCase() }, { _id: key }] }
    : { slug: key.toLowerCase() };
  const directMatch = await BlogModel.findOne(query).lean();
  if (directMatch) {
    return directMatch;
  }

  // Fallback for legacy MongoDB documents that predate a persisted `slug` field.
  const lowerKey = key.toLowerCase();
  const allDocs = await BlogModel.find({}).lean();
  return (
    allDocs.find(
      (doc) => normalizeArticleRecord(doc).slug.toLowerCase() === lowerKey
    ) || null
  );
}

async function resolveReadableStorePath() {
  for (const candidate of [PRIMARY_JSON_PATH, TMP_JSON_PATH]) {
    try {
      await fs.access(candidate);
      return candidate;
    } catch {
      // try next path
    }
  }
  return PRIMARY_JSON_PATH;
}

async function writeJsonAtomic(targetPath, records) {
  const serialized = JSON.stringify(records, null, 2);
  const pathsToTry =
    targetPath === TMP_JSON_PATH
      ? [TMP_JSON_PATH]
      : [targetPath, TMP_JSON_PATH];

  let lastError;
  for (const candidate of pathsToTry) {
    try {
      await fs.mkdir(path.dirname(candidate), { recursive: true });
      const tmpPath = `${candidate}.tmp-${process.pid}-${Date.now()}`;
      await fs.writeFile(tmpPath, serialized, "utf8");
      await fs.rename(tmpPath, candidate);
      return candidate;
    } catch (error) {
      lastError = error;
    }
  }
  throw lastError;
}

async function readLocalArticles() {
  const storePath = await resolveReadableStorePath();
  try {
    const raw = await fs.readFile(storePath, "utf8");
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed.map(normalizeArticleRecord);
    }
  } catch {
    // initialize store from DEFAULT_BLOGS
  }

  const seeded = DEFAULT_BLOGS.map(normalizeArticleRecord);
  await enqueueFileWrite(() => writeJsonAtomic(storePath, seeded));
  return seeded;
}

async function saveLocalArticles(records) {
  const storePath = await resolveReadableStorePath();
  return enqueueFileWrite(() => writeJsonAtomic(storePath, records));
}

async function tryConnectMongo() {
  if (!process.env.MONGODB_URI) {
    return false;
  }
  try {
    await connectDB();
    return true;
  } catch {
    return false;
  }
}

async function ensureMongoSeeded() {
  const count = await BlogModel.countDocuments();
  if (count > 0) {
    return;
  }
  const seedDocs = DEFAULT_BLOGS.map((blog) => ({
    ...normalizeArticleRecord(blog),
    _id: new mongoose.Types.ObjectId(blog._id),
  }));
  await BlogModel.insertMany(seedDocs, { ordered: false }).catch(() => {});
}

function buildUniqueSlug(title, existingArticles, excludeId = null) {
  const base = slugify(title);
  const taken = new Set(
    existingArticles
      .filter((item) => !excludeId || String(item._id) !== String(excludeId))
      .map((item) => item.slug.toLowerCase())
  );
  if (!taken.has(base)) {
    return base;
  }
  let suffix = 2;
  while (taken.has(`${base}-${suffix}`)) {
    suffix += 1;
  }
  return `${base}-${suffix}`;
}

function applyFiltersAndSort(
  allRecords,
  {
    q = "",
    tags = [],
    category = "",
    sort = "newest",
    includeDrafts = false,
    statusFilter = "",
  } = {}
) {
  const visible = allRecords.filter((article) => {
    if (!includeDrafts) {
      return article.status === "published";
    }
    if (statusFilter === "draft" || statusFilter === "published") {
      return article.status === statusFilter;
    }
    return true;
  });

  const tagCounts = new Map();
  const categorySet = new Set();

  for (const article of visible) {
    if (article.category) {
      categorySet.add(article.category);
    }
    for (const tag of article.tags) {
      const key = tag.toLowerCase();
      if (!tagCounts.has(key)) {
        tagCounts.set(key, { label: tag, count: 0 });
      }
      tagCounts.get(key).count += 1;
    }
  }

  const normalizedQuery = String(q || "").trim().toLowerCase();
  const normalizedTags = normalizeTags(tags).map((t) => t.toLowerCase());
  const normalizedCategory = String(category || "").trim();

  const filtered = visible.filter((article) => {
    if (
      normalizedCategory &&
      normalizedCategory.toLowerCase() !== "all" &&
      article.category.toLowerCase() !== normalizedCategory.toLowerCase()
    ) {
      return false;
    }

    if (normalizedTags.length > 0) {
      const articleTagKeys = new Set(article.tags.map((t) => t.toLowerCase()));
      const matchesAnyTag = normalizedTags.some((t) => articleTagKeys.has(t));
      if (!matchesAnyTag) {
        return false;
      }
    }

    if (normalizedQuery) {
      const haystack = [
        article.title,
        article.excerpt,
        article.category,
        article.author,
        article.tags.join(" "),
        article.content,
      ]
        .join("\n")
        .toLowerCase();
      if (!haystack.includes(normalizedQuery)) {
        return false;
      }
    }

    return true;
  });

  const sorted = [...filtered].sort((a, b) => {
    const timeA = new Date(a.publishedAt).getTime();
    const timeB = new Date(b.publishedAt).getTime();
    if (sort === "oldest") {
      return timeA - timeB;
    }
    if (sort === "shortest") {
      return a.readingTime - b.readingTime || timeB - timeA;
    }
    if (sort === "longest") {
      return b.readingTime - a.readingTime || timeB - timeA;
    }
    return timeB - timeA;
  });

  const allTags = Array.from(tagCounts.values())
    .sort((a, b) => b.count - a.count || a.label.localeCompare(b.label))
    .map((entry) => entry.label);

  const allCategories = Array.from(categorySet).sort((a, b) =>
    a.localeCompare(b)
  );

  return {
    articles: sorted,
    total: visible.length,
    filteredTotal: sorted.length,
    allTags,
    allCategories,
  };
}

export async function listArticles(options = {}) {
  const useMongo = await tryConnectMongo();
  if (useMongo) {
    await ensureMongoSeeded();
    const docs = await BlogModel.find({}).lean();
    const normalized = docs.map(normalizeArticleRecord);
    return {
      ...applyFiltersAndSort(normalized, options),
      source: "database",
    };
  }

  const localArticles = await readLocalArticles();
  return {
    ...applyFiltersAndSort(localArticles, options),
    source: "local-store",
  };
}

export async function getArticleBySlugOrId(
  identifier,
  { includeDrafts = false } = {}
) {
  const key = String(identifier || "").trim();
  if (!key) {
    return null;
  }

  const useMongo = await tryConnectMongo();
  if (useMongo) {
    await ensureMongoSeeded();
    const doc = await findMongoDocBySlugOrId(key);
    if (!doc) {
      return null;
    }
    const normalized = normalizeArticleRecord(doc);
    if (!includeDrafts && normalized.status !== "published") {
      return null;
    }
    return normalized;
  }

  const localArticles = await readLocalArticles();
  const lowerKey = key.toLowerCase();
  const match = localArticles.find(
    (item) => item.slug.toLowerCase() === lowerKey || item._id === key
  );
  if (!match) {
    return null;
  }
  if (!includeDrafts && match.status !== "published") {
    return null;
  }
  return match;
}

export async function getRelatedArticles(article, limit = 3) {
  const { articles } = await listArticles({ includeDrafts: false });
  const others = articles.filter((item) => item.slug !== article.slug);
  const currentTags = new Set(article.tags.map((t) => t.toLowerCase()));

  const scored = others
    .map((candidate) => {
      let score = 0;
      if (candidate.category === article.category) {
        score += 2;
      }
      for (const tag of candidate.tags) {
        if (currentTags.has(tag.toLowerCase())) {
          score += 3;
        }
      }
      return { candidate, score };
    })
    .sort(
      (a, b) =>
        b.score - a.score ||
        new Date(b.candidate.publishedAt).getTime() -
          new Date(a.candidate.publishedAt).getTime()
    );

  return scored.slice(0, limit).map((entry) => entry.candidate);
}

export async function createArticle(payload) {
  const nowIso = new Date().toISOString();
  const content = String(payload.content || "").trim();
  const readingTime = calculateReadingTime(content);
  const excerpt = deriveExcerpt(payload.excerpt, content);
  const tags = normalizeTags(payload.tags || []);
  const category = payload.category || "Technology";
  const status = payload.status === "draft" ? "draft" : "published";

  const useMongo = await tryConnectMongo();
  if (useMongo) {
    await ensureMongoSeeded();
    const existing = await BlogModel.find({}, { slug: 1 }).lean();
    const slug = buildUniqueSlug(payload.title, existing);
    const coverImage = resolveArticleCoverImage({
      slug,
      title: payload.title,
      category,
      coverImage: payload.coverImage,
    });
    const created = await BlogModel.create({
      slug,
      title: payload.title.trim(),
      excerpt,
      content,
      description: content,
      category,
      tags,
      status,
      readingTime,
      author: payload.author || "Niloy Kumar Mohonta",
      authorImg: "/author_img.jpg",
      coverImage,
      image: coverImage,
      imagePublicId: payload.imagePublicId || "",
      storageProvider: payload.storageProvider || "",
      publishedAt: nowIso,
      date: nowIso,
    });
    return {
      article: normalizeArticleRecord(created.toObject()),
      source: "database",
    };
  }

  const localArticles = await readLocalArticles();
  const slug = buildUniqueSlug(payload.title, localArticles);
  const coverImage = resolveArticleCoverImage({
    slug,
    title: payload.title,
    category,
    coverImage: payload.coverImage,
  });
  const record = normalizeArticleRecord({
    _id: crypto.randomBytes(12).toString("hex"),
    slug,
    title: payload.title.trim(),
    excerpt,
    content,
    description: content,
    category,
    tags,
    status,
    readingTime,
    author: payload.author || "Niloy Kumar Mohonta",
    authorImg: "/author_img.jpg",
    coverImage,
    image: coverImage,
    imagePublicId: payload.imagePublicId || "",
    storageProvider: payload.storageProvider || "",
    publishedAt: nowIso,
    date: nowIso,
    createdAt: nowIso,
    updatedAt: nowIso,
  });

  await saveLocalArticles([record, ...localArticles]);
  return { article: record, source: "local-store" };
}

export async function updateArticle(identifier, payload) {
  const key = String(identifier || "").trim();
  if (!key) {
    return null;
  }
  const nowIso = new Date().toISOString();

  const useMongo = await tryConnectMongo();
  if (useMongo) {
    await ensureMongoSeeded();
    const existingDoc = await findMongoDocBySlugOrId(key);
    if (!existingDoc) {
      return null;
    }

    const existing = normalizeArticleRecord(existingDoc);
    const nextTitle = payload.title !== undefined ? payload.title.trim() : existing.title;
    const nextCategory = payload.category ?? existing.category;
    const nextContent =
      payload.content !== undefined ? payload.content.trim() : existing.content;
    const nextExcerpt =
      payload.excerpt !== undefined
        ? deriveExcerpt(payload.excerpt, nextContent)
        : deriveExcerpt("", nextContent);
    const nextCoverImage = resolveArticleCoverImage({
      slug: existing.slug,
      title: nextTitle,
      category: nextCategory,
      coverImage:
        payload.coverImage !== undefined
          ? payload.coverImage
          : existing.coverImage,
    });
    const nextStatus = payload.status || existing.status;

    const updateFields = {
      slug: existing.slug,
      title: nextTitle,
      content: nextContent,
      description: nextContent,
      excerpt: nextExcerpt,
      readingTime: calculateReadingTime(nextContent),
      category: nextCategory,
      tags: payload.tags !== undefined ? normalizeTags(payload.tags) : existing.tags,
      coverImage: nextCoverImage,
      image: nextCoverImage,
      author: payload.author ?? existing.author,
      status: nextStatus,
      updatedAt: nowIso,
    };

    if (existing.status === "draft" && nextStatus === "published") {
      updateFields.publishedAt = nowIso;
      updateFields.date = nowIso;
    }

    const updated = await BlogModel.findByIdAndUpdate(
      existingDoc._id,
      { $set: updateFields },
      { new: true }
    ).lean();

    return {
      article: normalizeArticleRecord(updated),
      source: "database",
    };
  }

  const localArticles = await readLocalArticles();
  const lowerKey = key.toLowerCase();
  const index = localArticles.findIndex(
    (item) => item.slug.toLowerCase() === lowerKey || item._id === key
  );
  if (index === -1) {
    return null;
  }

  const existing = localArticles[index];
  const nextTitle = payload.title !== undefined ? payload.title.trim() : existing.title;
  const nextCategory = payload.category ?? existing.category;
  const nextContent =
    payload.content !== undefined ? payload.content.trim() : existing.content;
  const nextExcerpt =
    payload.excerpt !== undefined
      ? deriveExcerpt(payload.excerpt, nextContent)
      : deriveExcerpt("", nextContent);
  const nextCoverImage = resolveArticleCoverImage({
    slug: existing.slug,
    title: nextTitle,
    category: nextCategory,
    coverImage:
      payload.coverImage !== undefined
        ? payload.coverImage
        : existing.coverImage,
  });
  const nextStatus = payload.status || existing.status;
  const publishedAt =
    existing.status === "draft" && nextStatus === "published"
      ? nowIso
      : existing.publishedAt;

  const updated = normalizeArticleRecord({
    ...existing,
    title: nextTitle,
    content: nextContent,
    description: nextContent,
    excerpt: nextExcerpt,
    readingTime: calculateReadingTime(nextContent),
    category: nextCategory,
    tags: payload.tags !== undefined ? normalizeTags(payload.tags) : existing.tags,
    coverImage: nextCoverImage,
    image: nextCoverImage,
    author: payload.author ?? existing.author,
    status: nextStatus,
    publishedAt,
    date: publishedAt,
    updatedAt: nowIso,
  });

  const nextList = [...localArticles];
  nextList[index] = updated;
  await saveLocalArticles(nextList);

  return { article: updated, source: "local-store" };
}

export async function deleteArticle(identifier) {
  const key = String(identifier || "").trim();
  if (!key) {
    return null;
  }

  const useMongo = await tryConnectMongo();
  if (useMongo) {
    await ensureMongoSeeded();
    const existingDoc = await findMongoDocBySlugOrId(key);
    if (!existingDoc) {
      return null;
    }
    await BlogModel.findByIdAndDelete(existingDoc._id);
    if (existingDoc.imagePublicId || existingDoc.image) {
      await deleteBlogThumbnail({
        imageUrl: existingDoc.image,
        imagePublicId: existingDoc.imagePublicId,
      }).catch(() => {});
    }
    return { deleted: true, source: "database" };
  }

  const localArticles = await readLocalArticles();
  const lowerKey = key.toLowerCase();
  const target = localArticles.find(
    (item) => item.slug.toLowerCase() === lowerKey || item._id === key
  );
  if (!target) {
    return null;
  }

  const remaining = localArticles.filter((item) => item._id !== target._id);
  await saveLocalArticles(remaining);

  if (target.imagePublicId || target.image) {
    await deleteBlogThumbnail({
      imageUrl: target.image,
      imagePublicId: target.imagePublicId,
    }).catch(() => {});
  }

  return { deleted: true, source: "local-store" };
}
