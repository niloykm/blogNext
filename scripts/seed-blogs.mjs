import dotenv from "dotenv";
import mongoose from "mongoose";
import path from "path";
import { fileURLToPath } from "url";
import { connectDB } from "../lib/config/db.js";
import BlogModel from "../lib/models/BlogModel.js";
import { DEFAULT_BLOGS } from "../lib/data/defaultBlogs.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, "..");

if (!process.env.MONGODB_URI) {
  dotenv.config({ path: path.join(rootDir, ".env.local") });
}

async function seedBlogs() {
  await connectDB();

  let inserted = 0;
  let existing = 0;

  for (const article of DEFAULT_BLOGS) {
    const result = await BlogModel.updateOne(
      { _id: article._id },
      { $setOnInsert: article },
      { upsert: true }
    );
    if (result.upsertedCount > 0) {
      inserted += 1;
    } else {
      await BlogModel.updateOne(
        {
          _id: article._id,
          $or: [{ coverImage: "" }, { coverImage: { $exists: false } }],
        },
        {
          $set: {
            coverImage: article.coverImage,
            image: article.image,
          },
        }
      );
      existing += 1;
    }
  }

  console.log(
    `Seed complete: ${inserted} inserted, ${existing} already existed (${DEFAULT_BLOGS.length} total default articles).`
  );
}

seedBlogs()
  .catch((error) => {
    console.error("Failed to seed blogs:", error.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    if (mongoose.connection.readyState !== 0) {
      await mongoose.disconnect();
    }
  });
