import { connectDB } from "@/lib/config/db";
import BlogModel from "@/lib/models/BlogModel.js";
import fs from "fs";
import { writeFile } from "fs/promises";

const { NextResponse } = require("next/server");

const loadDB = async () => {
  await connectDB();
};

loadDB();

// API endpoint to get all blogs
export async function GET(request) {
  const blogId = request.nextUrl.searchParams.get("id");
  if (blogId) {
    const blog = await BlogModel.findById(blogId);
    return NextResponse.json(blog);
  } else {
    const blogs = await BlogModel.find({});
    return NextResponse.json({ blogs });
  }
}

// API End point for Uploading blog
export async function POST(request) {
  // Taking form data from request body
  const formData = await request.formData();

  // Keeping the current time stamp in variable
  const timeStamp = Date.now();

  // taking image from request body
  const image = formData.get("image");

  // converting the image data to buffer
  const imageByteData = await image.arrayBuffer();

  // Converts the ArrayBuffer data into a Node.js Buffer, which is easier
  // to work with for file operations and other binary data manipulations.
  const buffer = Buffer.from(imageByteData);

  // creating the path of the file also changinf the name with original image name
  const path = `./public/${timeStamp}_${image.name}`;

  // Converting the binary data to visible image content in the path, filename
  await writeFile(path, buffer);

  // Keeping only the filename in variable
  const imgUrl = `/${timeStamp}_${image.name}`;

  // To check if everything is working fine
  // console.log(imgUrl);

  const blogData = {
    title: `${formData.get("title")}`,
    description: `${formData.get("description")}`,
    category: `${formData.get("category")}`,
    author: `${formData.get("author")}`,
    image: `${imgUrl}`,
    authorImg: `${formData.get("authorImg")}`,
  };
  await BlogModel.create(blogData);
  console.log("Blog saved");

  return NextResponse.json({ success: true, msg: "Blog added" });
}

// Creating API endpoint to delete a blog
export async function DELETE(request) {
  const identy = await request.nextUrl.searchParams.get("id");
  const blog = await BlogModel.findById(identy);
  fs.unlink(`./public/${blog.image}`, () => {});
  await BlogModel.findByIdAndDelete(identy);
  return NextResponse.json({ msg: "Blog deleted" });
}
