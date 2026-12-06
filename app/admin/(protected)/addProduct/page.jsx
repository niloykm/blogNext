"use client";

import { assets } from "@/assets/assets";
import { ALLOWED_CATEGORIES } from "@/lib/utils/articles";
import axios from "axios";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { toast } from "react-toastify";

export default function AddBlogPage() {
  const router = useRouter();
  const [image, setImage] = useState(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [data, setData] = useState({
    title: "",
    description: "",
    category: "Technology",
    author: "Niloy Kumar Mohonta",
    authorImg: "/author_img.jpg",
    coverImage: "",
  });

  const fileInputRef = useRef(null);

  useEffect(() => {
    if (!image) {
      setPreviewUrl("");
      return undefined;
    }
    const objectUrl = URL.createObjectURL(image);
    setPreviewUrl(objectUrl);
    return () => {
      URL.revokeObjectURL(objectUrl);
    };
  }, [image]);

  const onChangeHandler = (e) => {
    const { name, value } = e.target;
    setData((prev) => ({ ...prev, [name]: value }));
  };

  const onSubmitHandler = async (e) => {
    e.preventDefault();
    if (isSubmitting) return;

    setIsSubmitting(true);
    try {
      const formData = new FormData();
      formData.append("title", data.title.trim());
      formData.append("description", data.description.trim());
      formData.append("category", data.category);
      formData.append("author", data.author.trim() || "Niloy Kumar Mohonta");
      formData.append("authorImg", data.authorImg);
      if (data.coverImage.trim()) {
        formData.append("coverImage", data.coverImage.trim());
      }
      if (image) {
        formData.append("image", image);
      }

      const response = await axios.post("/api/blog", formData);
      if (response.data?.success) {
        toast.success(response.data.msg || "Blog added");
        setImage(null);
        setData({
          title: "",
          description: "",
          category: "Technology",
          author: "Niloy Kumar Mohonta",
          authorImg: "/author_img.jpg",
          coverImage: "",
        });
        if (fileInputRef.current) {
          fileInputRef.current.value = "";
        }
      } else {
        toast.error(response.data?.msg || "Failed to publish blog.");
      }
    } catch (error) {
      if (error?.response?.status === 401) {
        router.push("/admin/login?next=/admin/addProduct");
        return;
      }
      toast.error(
        error?.response?.data?.msg ||
          "Could not publish blog. Verify cloud storage and database configuration."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form
      onSubmit={onSubmitHandler}
      className="py-6 px-5 sm:py-10 sm:px-10 max-w-2xl"
    >
      <h1 className="text-xl font-semibold text-gray-900 mb-6">
        Publish New Blog Post
      </h1>

      <div>
        <label
          htmlFor="blog-image"
          className="block text-base font-medium text-gray-800"
        >
          Upload thumbnail (optional)
        </label>
        <label htmlFor="blog-image" className="inline-block mt-3 cursor-pointer">
          <Image
            className="border border-gray-300 object-cover"
            alt="Blog thumbnail upload preview"
            src={previewUrl || assets.upload_area}
            width={160}
            height={90}
            unoptimized={Boolean(previewUrl)}
          />
        </label>
        <input
          ref={fileInputRef}
          onChange={(e) => setImage(e.target.files?.[0] || null)}
          type="file"
          id="blog-image"
          accept="image/png,image/jpeg,image/webp,image/gif,image/avif"
          className="sr-only"
        />
      </div>

      <div className="mt-5">
        <label
          htmlFor="blog-cover-url"
          className="block text-base font-medium text-gray-800"
        >
          Or Cover Image URL (optional, auto-assigned if blank)
        </label>
        <input
          id="blog-cover-url"
          name="coverImage"
          onChange={onChangeHandler}
          value={data.coverImage}
          type="text"
          placeholder="https://... or /images/blogs/..."
          className="w-full max-w-[540px] mt-2 px-4 py-3 border border-black outline-none"
        />
      </div>

      <div className="mt-5">
        <label
          htmlFor="blog-title"
          className="block text-base font-medium text-gray-800"
        >
          Blog title
        </label>
        <input
          id="blog-title"
          name="title"
          onChange={onChangeHandler}
          value={data.title}
          type="text"
          placeholder="Enter article title..."
          required
          className="w-full max-w-[540px] mt-2 px-4 py-3 border border-black outline-none"
        />
      </div>

      <div className="mt-5">
        <label
          htmlFor="blog-author"
          className="block text-base font-medium text-gray-800"
        >
          Author name
        </label>
        <input
          id="blog-author"
          name="author"
          onChange={onChangeHandler}
          value={data.author}
          type="text"
          placeholder="Niloy Kumar Mohonta"
          required
          className="w-full max-w-[540px] mt-2 px-4 py-3 border border-black outline-none"
        />
      </div>

      <div className="mt-5">
        <label
          htmlFor="blog-description"
          className="block text-base font-medium text-gray-800"
        >
          Blog description
        </label>
        <textarea
          id="blog-description"
          name="description"
          onChange={onChangeHandler}
          value={data.description}
          placeholder="Write article content here..."
          rows={6}
          required
          className="w-full max-w-[540px] mt-2 px-4 py-3 border border-black outline-none"
        />
      </div>

      <div className="mt-5">
        <label
          htmlFor="blog-category"
          className="block text-base font-medium text-gray-800"
        >
          Blog category
        </label>
        <select
          id="blog-category"
          name="category"
          onChange={onChangeHandler}
          value={data.category}
          className="w-48 mt-2 px-4 py-3 border border-black text-gray-700 bg-white outline-none"
        >
          {ALLOWED_CATEGORIES.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>
      </div>

      <button
        type="submit"
        disabled={isSubmitting}
        className="mt-8 w-44 h-12 bg-black text-white font-medium hover:bg-gray-800 disabled:opacity-60 transition-colors"
      >
        {isSubmitting ? "Publishing..." : "Publish Post"}
      </button>
    </form>
  );
}
