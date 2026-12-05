import { assets } from "@/assets/assets";
import Image from "next/image";
import Link from "next/link";

const BlogItem = ({ image, category, title, description, id }) => {
  const safeExcerpt = (description || "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 130);

  return (
    <article className="w-full max-w-[360px] mx-auto bg-white border border-black hover:shadow-[-7px_7px_0px_#000000] transition-shadow flex flex-col">
      <Link href={`/blogs/${id}`} className="block">
        <div className="relative w-full aspect-[16/10] border-b border-black bg-gray-100 overflow-hidden">
          <Image
            src={image}
            alt={title || "Article thumbnail"}
            fill
            sizes="(max-width: 640px) 100vw, 360px"
            className="object-cover"
          />
        </div>
      </Link>

      <div className="px-5 pt-4">
        <span className="px-2 py-0.5 inline-block bg-black text-white text-xs sm:text-sm font-medium">
          {category}
        </span>
      </div>

      <div className="p-5 flex-1 flex flex-col">
        <h2 className="mb-2 text-lg font-semibold tracking-tight text-gray-900">
          <Link href={`/blogs/${id}`} className="hover:underline">
            {title}
          </Link>
        </h2>
        <p className="mb-4 text-sm tracking-tight text-gray-700 leading-relaxed">
          {safeExcerpt}
          {(description || "").length > 130 ? "..." : ""}
        </p>
        <Link
          href={`/blogs/${id}`}
          className="mt-auto inline-flex items-center py-1 font-semibold text-sm text-gray-900 hover:underline"
        >
          <span>Read more</span>
          <Image
            src={assets.arrow}
            alt=""
            aria-hidden="true"
            width={12}
            height={12}
            className="ml-2"
          />
        </Link>
      </div>
    </article>
  );
};

export default BlogItem;
