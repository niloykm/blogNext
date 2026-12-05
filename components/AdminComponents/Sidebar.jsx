import { assets } from "@/assets/assets";
import Image from "next/image";
import Link from "next/link";

const Sidebar = () => {
  return (
    <aside className="flex flex-col bg-slate-100 border-b md:border-b-0 md:border-r border-black md:w-64 md:min-h-screen shrink-0">
      <div className="px-4 sm:px-6 py-3 min-h-[60px] flex items-center border-b border-black">
        <Link href="/" className="inline-block">
          <Image
            src={assets.logo}
            width={120}
            alt="Nil's Blog logo"
            className="w-[110px] sm:w-[120px] h-auto"
          />
        </Link>
      </div>
      <nav
        aria-label="Admin navigation"
        className="p-4 flex flex-wrap md:flex-col gap-3 md:gap-4"
      >
        <Link
          href="/admin/addProduct"
          className="flex items-center border border-black gap-2.5 font-medium px-3 py-2 bg-white shadow-[-4px_4px_0px_#000000] hover:bg-gray-50 text-sm sm:text-base"
        >
          <Image src={assets.add_icon} alt="Add blog" width={22} height={22} />
          <span>Add Blogs</span>
        </Link>
        <Link
          href="/admin/blogList"
          className="flex items-center border border-black gap-2.5 font-medium px-3 py-2 bg-white shadow-[-4px_4px_0px_#000000] hover:bg-gray-50 text-sm sm:text-base"
        >
          <Image
            src={assets.blog_icon}
            alt="Blog list"
            width={22}
            height={22}
          />
          <span>Blog List</span>
        </Link>
        <Link
          href="/admin/subscriptions"
          className="flex items-center border border-black gap-2.5 font-medium px-3 py-2 bg-white shadow-[-4px_4px_0px_#000000] hover:bg-gray-50 text-sm sm:text-base"
        >
          <Image
            src={assets.email_icon}
            alt="Subscriptions"
            width={22}
            height={22}
          />
          <span>Subscriptions</span>
        </Link>
      </nav>
    </aside>
  );
};

export default Sidebar;
