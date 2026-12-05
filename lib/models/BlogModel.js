import mongoose from "mongoose";

const { Schema, model, models } = mongoose;

const blogSchema = new Schema({
  title: {
    type: String,
    required: true,
    trim: true,
  },
  description: {
    type: String,
    required: true,
    trim: true,
  },
  category: {
    type: String,
    required: true,
    trim: true,
  },
  author: {
    type: String,
    required: true,
    trim: true,
  },
  image: {
    type: String,
    required: true,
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
    required: true,
    trim: true,
  },
  date: {
    type: Date,
    default: Date.now,
  },
});

const BlogModel = models.blog || model("blog", blogSchema);
export default BlogModel;
