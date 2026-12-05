"use client";

import { assets } from "@/assets/assets";
import Footer from "@/components/Footer";
import axios from "axios";
import Image from "next/image";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";

export default function BlogDetailPage() {
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!id) return;
    const controller = new AbortController();

    async function fetchBlogData() {
      setLoading(true);
      setError("");
      try {
        const response = await axios.get("/api/blog", {
          params: { id },
          signal: controller.signal,
        });
        setData(response.data);
      } catch (err) {
        if (axios.isCancel(err) || err?.name === "CanceledError") {
          return;
        }
        setError(
          err?.response?.data?.msg ||
            "Article not found or temporarily unavailable."
        );
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    fetchBlogData();
    return () => controller.abort();
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col">
        <div className="bg-gray-200 py-5 px-5 md:px-12 lg:px-28">
          <div className="flex justify-between items-center">
            <Link href="/" className="hover:cursor-pointer">
              <Image
                src={assets.logo}
                width={180}
                height={51}
                alt="Nil's Blog logo"
                className="w-[130px] sm:w-[180px] h-auto"
              />
            </Link>
            <Link
              href="/"
              className="flex items-center gap-2 font-medium text-sm sm:text-base py-2 px-4 sm:py-3 sm:px-6 border border-black bg-white shadow-[-7px_7px_0px_#000000]"
            >
              Back to Articles
            </Link>
          </div>
          <div className="my-20 text-center text-gray-600">
            Loading article...
          </div>
        </div>
        <div className="flex-1" />
        <Footer />
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="min-h-screen flex flex-col">
        <div className="bg-gray-200 py-5 px-5 md:px-12 lg:px-28">
          <div className="flex justify-between items-center">
            <Link href="/" className="hover:cursor-pointer">
              <Image
                src={assets.logo}
                width={180}
                height={51}
                alt="Nil's Blog logo"
                className="w-[130px] sm:w-[180px] h-auto"
              />
            </Link>
            <Link
              href="/"
              className="flex items-center gap-2 font-medium text-sm sm:text-base py-2 px-4 sm:py-3 sm:px-6 border border-black bg-white shadow-[-7px_7px_0px_#000000]"
            >
              Back to Articles
            </Link>
          </div>
        </div>
        <main className="flex-1 flex flex-col items-center justify-center px-5 py-20 text-center">
          <h1 className="text-2xl font-semibold text-gray-900">
            Article Unavailable
          </h1>
          <p className="mt-2 text-gray-600 max-w-md">{error}</p>
          <Link
            href="/"
            className="mt-6 px-6 py-3 bg-black text-white font-medium hover:bg-gray-800"
          >
            Return to Home
          </Link>
        </main>
        <Footer />
      </div>
    );
  }

  const authorImgSrc =
    data.authorImg && data.authorImg !== "/author_img.png"
      ? data.authorImg
      : "/author_img.jpg";

  const paragraphs = String(data.description || "")
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean);

  return (
    <div className="min-h-screen flex flex-col">
      <div className="bg-gray-200 py-5 px-5 md:px-12 lg:px-28">
        <div className="flex justify-between items-center gap-4">
          <Link href="/" className="hover:cursor-pointer shrink-0">
            <Image
              src={assets.logo}
              width={180}
              height={51}
              alt="Nil's Blog logo"
              className="w-[130px] sm:w-[180px] h-auto"
            />
          </Link>
          <Link
            href="/"
            className="flex items-center gap-2 font-medium text-sm sm:text-base py-2 px-4 sm:py-3 sm:px-6 border border-black bg-white shadow-[-7px_7px_0px_#000000] hover:bg-black hover:text-white transition-colors shrink-0"
          >
            <span>All Articles</span>
            <Image
              src={assets.arrow}
              alt=""
              aria-hidden="true"
              width={12}
              height={12}
            />
          </Link>
        </div>

        <div className="text-center my-16 sm:my-24">
          {data.category && (
            <span className="inline-block mb-4 px-3 py-1 bg-black text-white text-xs sm:text-sm font-medium">
              {data.category}
            </span>
          )}
          <h1 className="text-2xl sm:text-5xl font-semibold max-w-[740px] mx-auto text-gray-900 leading-tight break-words">
            {data.title}
          </h1>
          <Image
            className="mx-auto mt-6 border-2 border-white rounded-full object-cover"
            src={authorImgSrc}
            width={60}
            height={60}
            alt={data.author ? `${data.author} portrait` : "Author portrait"}
          />
          <p className="mt-2 pb-4 text-base sm:text-lg max-w-[740px] mx-auto font-medium text-gray-800">
            {data.author}
          </p>
        </div>
      </div>

      <main className="flex-1 w-full px-5">
        <article className="max-w-[800px] mx-auto -mt-12 sm:-mt-20 mb-14">
          <div className="relative w-full aspect-[16/9] border-4 border-white bg-gray-100 shadow-sm overflow-hidden">
            <Image
              className="object-cover"
              src={data.image}
              alt={data.title || "Article hero image"}
              fill
              sizes="(max-width: 840px) 100vw, 800px"
              priority
            />
          </div>

          <div className="blog-content text-gray-800 text-base sm:text-lg leading-relaxed break-words">
            {paragraphs.map((paragraph, idx) => (
              <p key={idx} className="mb-5">
                {paragraph}
              </p>
            ))}
          </div>
        </article>
      </main>

      <Footer />
    </div>
  );
}
