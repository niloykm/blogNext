import mongoose from "mongoose";

const { Schema, model, models } = mongoose;

const blogSchema = new Schema(
  {
    slug: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
    },
    excerpt: {
      type: String,
      default: "",
      trim: true,
    },
    content: {
      type: String,
      default: "",
      trim: true,
    },
    description: {
      type: String,
      default: "",
      trim: true,
    },
    category: {
      type: String,
      required: true,
      trim: true,
      default: "Technology",
    },
    tags: {
      type: [String],
      default: [],
    },
    status: {
      type: String,
      enum: ["draft", "published"],
      default: "published",
    },
    readingTime: {
      type: Number,
      default: 1,
      min: 1,
    },
    author: {
      type: String,
      required: true,
      trim: true,
      default: "Niloy Kumar Mohonta",
    },
    coverImage: {
      type: String,
      default: "",
      trim: true,
    },
    image: {
      type: String,
      default: "",
      trim: true,
    },
    imagePublicId: {
      type: String,
      default: "",
      trim: true,
    },
    storageProvider: {
      type: String,
      default: "",
      trim: true,
    },
    authorImg: {
      type: String,
      default: "/author_img.jpg",
      trim: true,
    },
    publishedAt: {
      type: Date,
      default: Date.now,
    },
    date: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

blogSchema.index({ status: 1, publishedAt: -1 });
blogSchema.index({ tags: 1 });

const BlogModel = models.blog || model("blog", blogSchema);
export default BlogModel;
