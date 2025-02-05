import { assets } from "@/assets/assets";
import Image from "next/image";
import Link from "next/link";

const Footer = () => {
  return (
    <>
      <div className=" flex justify-around flex-col gap-2 sm:gap-0 sm:flex-row bg-black py-5 items-center">
        <Link className=" hover:cursor-pointer" href={"/"}>
          <Image src={assets.logo_light} width={120} alt="logo icon" />
        </Link>

        <p className=" text-sm text-white">
          All rights reserved by
          <span>
            <a href="https://portfolio-nu-ten-59.vercel.app/" target="_blank">
              &nbsp;&copy;niloy
            </a>
          </span>
        </p>
        <div className=" flex">
          <a
            href="https://www.facebook.com/niloykumarmohonta000"
            target="_blank"
          >
            <Image
              src={assets.facebook_icon}
              alt="Facebook"
              width={40}
              className=" cursor-pointer"
            />
          </a>

          <a href="https://x.com/niloykmohonta" target="_blank">
            <Image
              src={assets.twitter_icon}
              alt="Facebook"
              width={40}
              className=" cursor-pointer"
            />
          </a>
          <a
            href="https://www.linkedin.com/in/niloykumarmohonta000/"
            target="_blank"
          >
            <div className="ml-1 flex items-center justify-center rounded-full bg-white w-8 h-8">
              <Image
                src={assets.linkedIn_icon}
                alt="LinkedIn"
                width={20}
                className=" cursor-pointer"
              />
            </div>{" "}
          </a>
          <a href="https://portfolio-nu-ten-59.vercel.app/" target="_blank">
            <div className="ml-2 flex items-center justify-center rounded-full bg-white w-8 h-8">
              <Image
                src={assets.nLogo}
                alt="N logo"
                className=" w-3.5 object-contain"
              />
            </div>
          </a>
        </div>
      </div>
    </>
  );
};

export default Footer;
