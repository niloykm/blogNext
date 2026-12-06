import { redirect } from "next/navigation";
import Image from "next/image";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { assets } from "@/assets/assets";
import AdminLogoutButton from "@/components/AdminComponents/AdminLogoutButton";
import Sidebar from "@/components/AdminComponents/Sidebar";
import { getServerAdminSession } from "@/lib/auth/adminAuth";

export const dynamic = "force-dynamic";

export default async function ProtectedAdminLayout({ children }) {
  const session = await getServerAdminSession();
  if (!session) {
    redirect("/admin/login");
  }

  return (
    <div className="flex flex-col md:flex-row min-h-screen bg-white">
      <ToastContainer theme="dark" />
      <Sidebar />
      <div className="flex flex-col flex-1 min-w-0">
        <header className="flex items-center justify-between gap-4 w-full py-3 min-h-[60px] px-4 sm:px-8 border-b border-black bg-white">
          <h2 className="font-semibold text-base sm:text-lg text-gray-900">
            Admin Panel
          </h2>
          <div className="flex items-center gap-3">
            <span className="hidden sm:inline text-sm text-gray-600">
              {session.username}
            </span>
            <Image
              src={assets.profile_icon}
              width={36}
              height={36}
              alt="Admin profile"
              className="rounded-full border border-gray-300"
            />
            <AdminLogoutButton />
          </div>
        </header>
        <main className="flex-1 min-w-0">{children}</main>
      </div>
    </div>
  );
}
