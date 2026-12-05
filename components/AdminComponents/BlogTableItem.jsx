import { assets } from "@/assets/assets";
import Image from "next/image";

const BlogTableItem = ({
  authorImg,
  title,
  author,
  date,
  deleteBlog,
  mongoId,
}) => {
  const blogDate = date ? new Date(date) : null;
  const normalizedAuthorImg =
    authorImg && authorImg !== "/author_img.png"
      ? authorImg
      : assets.profile_icon;

  return (
    <tr className="bg-white border-b">
      <th
        scope="row"
        className="items-center gap-3 hidden sm:flex px-6 py-4 font-medium text-gray-900 whitespace-nowrap"
      >
        <Image
          width={36}
          height={36}
          src={normalizedAuthorImg}
          alt={author ? `${author} avatar` : "Author avatar"}
          className="rounded-full object-cover"
        />
        <span>{author || "Niloy Kumar Mohonta"}</span>
      </th>
      <td className="px-4 sm:px-6 py-4 font-medium text-gray-900">
        {title || "Untitled"}
      </td>
      <td className="px-4 sm:px-6 py-4 whitespace-nowrap">
        {blogDate && !Number.isNaN(blogDate.getTime())
          ? blogDate.toDateString()
          : "N/A"}
      </td>
      <td className="px-4 sm:px-6 py-4">
        <button
          type="button"
          onClick={() => deleteBlog(mongoId)}
          aria-label={`Delete ${title || "blog post"}`}
          className="px-2.5 py-1 border border-gray-300 text-gray-700 hover:bg-red-600 hover:text-white hover:border-red-600 transition-colors"
        >
          Delete
        </button>
      </td>
    </tr>
  );
};

export default BlogTableItem;
