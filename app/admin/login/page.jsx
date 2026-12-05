"use client";

import { assets } from "@/assets/assets";
import axios from "axios";
import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";

function AdminLoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [username, setUsername] = useState("admin");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const rawNext = searchParams.get("next") || "";
  const safeNext =
    rawNext.startsWith("/admin") && rawNext !== "/admin/login"
      ? rawNext
      : "/admin/blogList";

  const onSubmitHandler = async (e) => {
    e.preventDefault();
    if (isSubmitting) return;
    setError("");
    setIsSubmitting(true);

    try {
      const response = await axios.post("/api/admin/login", {
        username: username.trim(),
        password,
      });
      if (response.data?.success) {
        router.push(safeNext);
        router.refresh();
      } else {
        setError(response.data?.msg || "Login failed.");
      }
    } catch (err) {
      const msg =
        err?.response?.data?.msg ||
        "Unable to sign in. Please verify your credentials.";
      setError(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-center items-center px-5 py-10">
      <div className="w-full max-w-md bg-white border border-black shadow-[-7px_7px_0px_#000000] p-6 sm:p-8">
        <div className="flex items-center justify-between mb-6">
          <Link href="/" className="inline-block">
            <Image
              src={assets.logo}
              width={140}
              alt="Nil's Blog logo"
              className="w-[120px] sm:w-[140px] h-auto"
            />
          </Link>
          <Link
            href="/"
            className="text-sm font-medium text-gray-700 underline hover:text-black"
          >
            Back to blog
          </Link>
        </div>

        <h1 className="text-2xl font-semibold text-gray-900">Admin Sign In</h1>
        <p className="mt-1 text-sm text-gray-600">
          Authenticate to manage published articles and newsletter subscribers.
        </p>

        {error && (
          <div
            role="alert"
            className="mt-4 border border-red-600 bg-red-50 px-3 py-2 text-sm text-red-800"
          >
            {error}
          </div>
        )}

        <form onSubmit={onSubmitHandler} className="mt-6 space-y-4">
          <div>
            <label
              htmlFor="admin-username"
              className="block text-sm font-medium text-gray-800 mb-1.5"
            >
              Username
            </label>
            <input
              id="admin-username"
              name="username"
              type="text"
              autoComplete="username"
              required
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full px-3.5 py-2.5 border border-black outline-none focus:ring-2 focus:ring-black"
              placeholder="admin"
            />
          </div>

          <div>
            <label
              htmlFor="admin-password"
              className="block text-sm font-medium text-gray-800 mb-1.5"
            >
              Password
            </label>
            <input
              id="admin-password"
              name="password"
              type="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-3.5 py-2.5 border border-black outline-none focus:ring-2 focus:ring-black"
              placeholder="Enter admin password"
            />
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full py-3 bg-black text-white font-medium hover:bg-gray-800 disabled:opacity-60 transition-colors"
          >
            {isSubmitting ? "Signing in..." : "Sign In"}
          </button>
        </form>
      </div>
    </div>
  );
}

export default function AdminLoginPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-slate-50 flex items-center justify-center px-5">
          <p className="text-sm text-gray-600">Loading sign-in form...</p>
        </div>
      }
    >
      <AdminLoginForm />
    </Suspense>
  );
}
