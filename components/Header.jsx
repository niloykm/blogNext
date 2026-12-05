"use client";

import { assets } from "@/assets/assets";
import axios from "axios";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { toast } from "react-toastify";

const Header = () => {
  const [email, setEmail] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const onSubmitHandler = async (e) => {
    e.preventDefault();
    if (isSubmitting) return;

    const trimmedEmail = email.trim();
    if (!trimmedEmail) {
      toast.error("Please enter your email address.");
      return;
    }

    setIsSubmitting(true);
    try {
      const formData = new FormData();
      formData.append("email", trimmedEmail);
      const response = await axios.post("/api/email", formData);
      if (response.data?.success) {
        toast.success(response.data.msg || "Email subscribed");
        setEmail("");
      } else {
        toast.error(response.data?.msg || "Subscription failed.");
      }
    } catch (error) {
      toast.error(
        error?.response?.data?.msg ||
          "Unable to subscribe right now. Please try again."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <header className="py-5 px-5 md:px-12 lg:px-28">
      <div className="flex justify-between items-center gap-4">
        <Link className="hover:cursor-pointer shrink-0" href="/">
          <Image
            src={assets.logo}
            width={180}
            height={51}
            alt="Nil's Blog logo"
            className="w-[130px] sm:w-[180px] h-auto"
          />
        </Link>
        <a
          href="#articles"
          className="flex items-center gap-2 font-medium text-sm sm:text-base py-2 px-4 sm:py-3 sm:px-6 border border-solid border-black shadow-[-7px_7px_0px_#000000] hover:bg-black hover:text-white transition-colors shrink-0"
        >
          <span>Explore Articles</span>
          <Image
            src={assets.arrow}
            alt=""
            aria-hidden="true"
            width={12}
            height={12}
          />
        </a>
      </div>

      <div className="text-center my-10 sm:my-12">
        <h1 className="text-3xl sm:text-5xl font-medium tracking-tight text-gray-900">
          Latest Blogs
        </h1>
        <p className="mt-6 sm:mt-8 max-w-[740px] mx-auto text-sm sm:text-base text-gray-700 leading-relaxed">
          Practical engineering notes on Next.js, full-stack TypeScript,
          serverless databases, and shipping resilient web software — written by
          Niloy Kumar Mohonta.
        </p>

        <form
          onSubmit={onSubmitHandler}
          className="flex w-full max-w-[500px] mx-auto mt-8 sm:mt-10 border border-black shadow-[-7px_7px_0px_#000000] bg-white"
        >
          <label htmlFor="newsletter-email" className="sr-only">
            Email address
          </label>
          <input
            id="newsletter-email"
            name="email"
            type="email"
            autoComplete="email"
            required
            onChange={(e) => setEmail(e.target.value)}
            value={email}
            placeholder="Enter your email"
            className="min-w-0 flex-1 pl-4 pr-2 py-3 text-sm sm:text-base outline-none bg-transparent"
          />
          <button
            type="submit"
            disabled={isSubmitting}
            className="shrink-0 border-l border-black py-3.5 px-4 sm:px-8 text-sm sm:text-base font-medium hover:bg-gray-800 hover:text-white active:bg-gray-700 active:text-white disabled:opacity-60 transition-colors"
          >
            {isSubmitting ? "Saving..." : "Subscribe"}
          </button>
        </form>
      </div>
    </header>
  );
};

export default Header;
