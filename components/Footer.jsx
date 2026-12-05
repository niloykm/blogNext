import { assets } from "@/assets/assets";
import Image from "next/image";
import Link from "next/link";

const Footer = () => {
  return (
    <footer className="flex justify-around flex-col gap-4 sm:gap-0 sm:flex-row bg-black py-6 px-5 items-center">
      <Link className="hover:cursor-pointer" href="/">
        <Image
          src={assets.logo_light}
          width={120}
          height={33}
          alt="Nil's Blog logo"
        />
      </Link>

      <p className="text-sm text-white text-center">
        All rights reserved by{" "}
        <a
          href="https://niloykm.vercel.app/"
          target="_blank"
          rel="noopener noreferrer"
          className="underline hover:text-gray-300"
        >
          &copy; niloy
        </a>
      </p>

      <div className="flex items-center gap-2">
        <a
          href="https://www.facebook.com/niloykumarmohonta000"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Niloy on Facebook"
        >
          <Image
            src={assets.facebook_icon}
            alt="Facebook"
            width={40}
            height={40}
            className="cursor-pointer"
          />
        </a>

        <a
          href="https://x.com/niloykmohonta"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Niloy on X (Twitter)"
        >
          <Image
            src={assets.twitter_icon}
            alt="X (Twitter)"
            width={40}
            height={40}
            className="cursor-pointer"
          />
        </a>

        <a
          href="https://www.linkedin.com/in/niloykumarmohonta000/"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Niloy on LinkedIn"
        >
          <div className="flex items-center justify-center rounded-full bg-white w-8 h-8">
            <Image
              src={assets.linkedIn_icon}
              alt="LinkedIn"
              width={20}
              height={20}
              className="cursor-pointer"
            />
          </div>
        </a>

        <a
          href="https://niloykm.vercel.app/"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Niloy Portfolio"
        >
          <div className="flex items-center justify-center rounded-full bg-white w-8 h-8">
            <Image
              src={assets.nLogo}
              alt="Niloy Portfolio"
              width={14}
              height={14}
              className="w-3.5 object-contain"
            />
          </div>
        </a>
      </div>
    </footer>
  );
};

export default Footer;
