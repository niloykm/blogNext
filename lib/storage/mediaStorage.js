import crypto from "crypto";
import { del, put } from "@vercel/blob";

export const MAX_IMAGE_BYTES = 5 * 1024 * 1024; // 5 MB

export class StorageConfigError extends Error {
  constructor(message) {
    super(message);
    this.name = "StorageConfigError";
  }
}

export class MediaValidationError extends Error {
  constructor(message) {
    super(message);
    this.name = "MediaValidationError";
  }
}

export function detectImageType(buffer) {
  if (!Buffer.isBuffer(buffer) || buffer.length < 12) {
    return null;
  }

  // JPEG: FF D8 FF
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return { mime: "image/jpeg", ext: "jpg" };
  }

  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47
  ) {
    return { mime: "image/png", ext: "png" };
  }

  // GIF: GIF87a / GIF89a
  if (
    buffer[0] === 0x47 &&
    buffer[1] === 0x49 &&
    buffer[2] === 0x46 &&
    buffer[3] === 0x38
  ) {
    return { mime: "image/gif", ext: "gif" };
  }

  // WebP: RIFF....WEBP
  if (
    buffer.subarray(0, 4).toString("ascii") === "RIFF" &&
    buffer.subarray(8, 12).toString("ascii") === "WEBP"
  ) {
    return { mime: "image/webp", ext: "webp" };
  }

  // AVIF: ....ftypavif or ....ftypavis
  if (buffer.subarray(4, 8).toString("ascii") === "ftyp") {
    const brand = buffer.subarray(8, 12).toString("ascii");
    if (brand === "avif" || brand === "avis") {
      return { mime: "image/avif", ext: "avif" };
    }
  }

  return null;
}

function getCloudinaryConfig() {
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME?.trim();
  const apiKey = process.env.CLOUDINARY_API_KEY?.trim();
  const apiSecret = process.env.CLOUDINARY_API_SECRET?.trim();
  if (cloudName && apiKey && apiSecret) {
    return { cloudName, apiKey, apiSecret };
  }
  return null;
}

function signCloudinaryParams(params, apiSecret) {
  const sorted = Object.keys(params)
    .sort()
    .map((key) => `${key}=${params[key]}`)
    .join("&");
  return crypto
    .createHash("sha1")
    .update(`${sorted}${apiSecret}`)
    .digest("hex");
}

async function uploadToCloudinary(buffer, mime, publicId, config) {
  const timestamp = Math.floor(Date.now() / 1000);
  const folder = "nils-blog";
  const signature = signCloudinaryParams(
    { folder, public_id: publicId, timestamp },
    config.apiSecret
  );

  const formData = new FormData();
  formData.append("file", new Blob([buffer], { type: mime }), `${publicId}`);
  formData.append("api_key", config.apiKey);
  formData.append("timestamp", String(timestamp));
  formData.append("folder", folder);
  formData.append("public_id", publicId);
  formData.append("signature", signature);

  const response = await fetch(
    `https://api.cloudinary.com/v1_1/${encodeURIComponent(config.cloudName)}/image/upload`,
    {
      method: "POST",
      body: formData,
    }
  );

  const payload = await response.json().catch(() => null);
  if (!response.ok || !payload?.secure_url) {
    throw new Error(
      payload?.error?.message || "Cloudinary upload request failed."
    );
  }

  return {
    url: payload.secure_url,
    publicId: payload.public_id || `${folder}/${publicId}`,
    provider: "cloudinary",
  };
}

export async function uploadBlogThumbnail(file) {
  if (!file || typeof file.arrayBuffer !== "function") {
    throw new MediaValidationError("A thumbnail image file is required.");
  }

  if (typeof file.size === "number" && file.size === 0) {
    throw new MediaValidationError("Uploaded thumbnail file is empty.");
  }

  if (typeof file.size === "number" && file.size > MAX_IMAGE_BYTES) {
    throw new MediaValidationError(
      "Thumbnail image must be 5 MB or smaller."
    );
  }

  const buffer = Buffer.from(await file.arrayBuffer());
  if (buffer.length === 0) {
    throw new MediaValidationError("Uploaded thumbnail file is empty.");
  }
  if (buffer.length > MAX_IMAGE_BYTES) {
    throw new MediaValidationError(
      "Thumbnail image must be 5 MB or smaller."
    );
  }

  const detected = detectImageType(buffer);
  if (!detected) {
    throw new MediaValidationError(
      "Unsupported image format. Please upload a PNG, JPEG, WebP, GIF, or AVIF image."
    );
  }

  const opaqueId = crypto.randomUUID();
  const safeKey = `blogs/${opaqueId}.${detected.ext}`;

  const blobToken = process.env.BLOB_READ_WRITE_TOKEN?.trim();
  if (blobToken) {
    const blob = await put(safeKey, buffer, {
      access: "public",
      contentType: detected.mime,
      addRandomSuffix: true,
      token: blobToken,
    });
    return {
      url: blob.url,
      publicId: blob.url,
      provider: "vercel-blob",
    };
  }

  const cloudinaryConfig = getCloudinaryConfig();
  if (cloudinaryConfig) {
    return uploadToCloudinary(buffer, detected.mime, opaqueId, cloudinaryConfig);
  }

  throw new StorageConfigError(
    "Cloud media storage is not configured. Set BLOB_READ_WRITE_TOKEN or Cloudinary credentials."
  );
}

export async function deleteBlogThumbnail({ imageUrl, imagePublicId } = {}) {
  if (!imageUrl || typeof imageUrl !== "string") {
    return;
  }

  // Static local assets (e.g. /images/blogs/...) are never unlinked from disk.
  if (imageUrl.startsWith("/")) {
    return;
  }

  let parsedUrl;
  try {
    parsedUrl = new URL(imageUrl);
  } catch {
    return;
  }

  const blobToken = process.env.BLOB_READ_WRITE_TOKEN?.trim();
  if (
    parsedUrl.hostname.endsWith(".public.blob.vercel-storage.com") &&
    blobToken
  ) {
    try {
      await del(imageUrl, { token: blobToken });
    } catch (error) {
      console.error("Failed to delete Vercel Blob asset:", error.message);
    }
    return;
  }

  const cloudinaryConfig = getCloudinaryConfig();
  if (
    parsedUrl.hostname === "res.cloudinary.com" &&
    imagePublicId &&
    cloudinaryConfig
  ) {
    try {
      const timestamp = Math.floor(Date.now() / 1000);
      const signature = signCloudinaryParams(
        { public_id: imagePublicId, timestamp },
        cloudinaryConfig.apiSecret
      );
      const formData = new FormData();
      formData.append("public_id", imagePublicId);
      formData.append("api_key", cloudinaryConfig.apiKey);
      formData.append("timestamp", String(timestamp));
      formData.append("signature", signature);

      await fetch(
        `https://api.cloudinary.com/v1_1/${encodeURIComponent(cloudinaryConfig.cloudName)}/image/destroy`,
        {
          method: "POST",
          body: formData,
        }
      );
    } catch (error) {
      console.error("Failed to delete Cloudinary asset:", error.message);
    }
  }
}
