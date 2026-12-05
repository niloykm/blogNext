"use client";

import BlogTableItem from "@/components/AdminComponents/BlogTableItem";
import axios from "axios";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { toast } from "react-toastify";

export default function AdminBlogListPage() {
  const router = useRouter();
  const [blogs, setBlogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchBlogs = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const response = await axios.get("/api/blog", {
        params: { source: "db" },
      });
      setBlogs(Array.isArray(response.data?.blogs) ? response.data.blogs : []);
    } catch (err) {
      if (err?.response?.status === 401) {
        router.push("/admin/login?next=/admin/blogList");
        return;
      }
      setError(
        err?.response?.data?.msg || "Failed to load blogs from the database."
      );
    } finally {
      setLoading(false);
    }
  }, [router]);

  const deleteBlog = async (mongoId) => {
    try {
      const response = await axios.delete("/api/blog", {
        params: { id: mongoId },
      });
      if (response.data?.success) {
        toast.success(response.data.msg || "Blog deleted");
        await fetchBlogs();
      } else {
        toast.error(response.data?.msg || "Failed to delete blog.");
      }
    } catch (err) {
      if (err?.response?.status === 401) {
        router.push("/admin/login?next=/admin/blogList");
        return;
      }
      toast.error(err?.response?.data?.msg || "Failed to delete blog.");
    }
  };

  useEffect(() => {
    fetchBlogs();
  }, [fetchBlogs]);

  return (
    <div className="flex-1 py-6 px-5 sm:py-10 sm:px-10">
      <h1 className="text-xl font-semibold text-gray-900">All Blogs</h1>

      {error && (
        <div
          role="alert"
          className="mt-4 max-w-[900px] border border-red-600 bg-red-50 px-4 py-3 text-sm text-red-800"
        >
          {error}
        </div>
      )}

      <div className="relative w-full max-w-[900px] max-h-[75vh] overflow-x-auto mt-4 border border-gray-400 scrollbar-hide">
        <table className="w-full text-sm text-gray-600">
          <thead className="text-xs sm:text-sm text-gray-700 text-left uppercase bg-gray-50 border-b border-gray-300">
            <tr>
              <th scope="col" className="hidden sm:table-cell px-6 py-3">
                Author name
              </th>
              <th scope="col" className="px-4 sm:px-6 py-3">
                Blog title
              </th>
              <th scope="col" className="px-4 sm:px-6 py-3">
                Date
              </th>
              <th scope="col" className="px-4 sm:px-6 py-3">
                Action
              </th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={4} className="px-6 py-8 text-center text-gray-500">
                  Loading articles...
                </td>
              </tr>
            ) : blogs.length === 0 ? (
              <tr>
                <td colSpan={4} className="px-6 py-8 text-center text-gray-500">
                  No published articles found in the database.
                </td>
              </tr>
            ) : (
              blogs.map((item) => (
                <BlogTableItem
                  key={item._id}
                  mongoId={item._id}
                  title={item.title}
                  author={item.author}
                  authorImg={item.authorImg}
                  date={item.date}
                  deleteBlog={deleteBlog}
                />
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
