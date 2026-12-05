"use client";

import axios from "axios";
import { useEffect, useState } from "react";
import BlogItem from "./BlogItem";

const CATEGORIES = ["All", "Technology", "Startup", "Lifestyle"];

const BlogList = () => {
  const [menu, setMenu] = useState("All");
  const [blogs, setBlogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    async function fetchBlogs() {
      setLoading(true);
      setError("");
      try {
        const response = await axios.get("/api/blog", {
          signal: controller.signal,
        });
        const list = Array.isArray(response.data?.blogs)
          ? response.data.blogs
          : [];
        setBlogs(list);
      } catch (err) {
        if (axios.isCancel(err) || err?.name === "CanceledError") {
          return;
        }
        setError("Unable to load articles right now. Please refresh shortly.");
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    fetchBlogs();
    return () => controller.abort();
  }, []);

  const filteredBlogs = blogs.filter((item) =>
    menu === "All" ? true : item.category === menu
  );

  return (
    <section id="articles" className="px-5 md:px-12 lg:px-20 pb-16">
      <div
        role="group"
        aria-label="Filter articles by category"
        className="flex flex-wrap justify-center gap-3 sm:gap-6 my-8 sm:my-10"
      >
        {CATEGORIES.map((category) => {
          const isActive = menu === category;
          return (
            <button
              key={category}
              type="button"
              aria-pressed={isActive}
              onClick={() => setMenu(category)}
              className={
                isActive
                  ? "bg-black text-white py-1.5 px-4 rounded-sm text-sm sm:text-base font-medium"
                  : "py-1.5 px-3 text-sm sm:text-base text-gray-700 hover:text-black font-medium transition-colors"
              }
            >
              {category}
            </button>
          );
        })}
      </div>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8 max-w-6xl mx-auto">
          {[1, 2, 3].map((item) => (
            <div
              key={item}
              className="border border-gray-200 bg-gray-50 h-[380px] animate-pulse"
            />
          ))}
        </div>
      ) : error ? (
        <div
          role="alert"
          className="max-w-xl mx-auto border border-black bg-white p-6 text-center shadow-[-5px_5px_0px_#000000]"
        >
          <p className="text-gray-800 font-medium">{error}</p>
        </div>
      ) : filteredBlogs.length === 0 ? (
        <div className="max-w-xl mx-auto border border-gray-300 bg-white p-8 text-center">
          <p className="text-gray-600">
            No articles published in the {menu} category yet.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8 max-w-6xl mx-auto">
          {filteredBlogs.map((item) => (
            <BlogItem
              key={item._id}
              id={item._id}
              image={item.image}
              title={item.title}
              description={item.description}
              category={item.category}
            />
          ))}
        </div>
      )}
    </section>
  );
};

export default BlogList;
