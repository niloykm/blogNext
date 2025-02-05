"use client";
import { assets } from "@/assets/assets";
import Footer from "@/components/Footer";
import axios from "axios";
import Image from "next/image";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";

const page = () => {
  const { id } = useParams();
  const [data, setData] = useState(null);
  const fetchBlogData = async () => {
    const response = await axios.get("/api/blog", {
      params: { id: id },
    });
    setData(response.data);
  };

  useEffect(() => {
    // Ensure id is defined before fetching data
    if (id) fetchBlogData();
  }, [id]);

  return data ? (
    <>
      <div className=" bg-gray-200 py-5 px-5 md:px-12 lg:px-28">
        <div className=" flex justify-between items-center">
          <Link href={"/"} className=" hover:cursor-pointer">
            <Image
              src={assets.logo}
              width={180}
              alt="Logo"
              className=" w-[130px] sm:w-auto"
            />
          </Link>
          <button className=" flex items-center gap-2 font-medium py-1 px-3 sm:py-3 sm:px-6 border border-black shadow-[-7px_7px_0px_#000000]">
            Get Started
            <Image src={assets.arrow} alt="Arrow key" />
          </button>
        </div>
        <div className=" text-center my-24">
          <h1 className=" text-2xl sm:text-5xl font-semibold max-w-[700px] mx-auto">
            {data.title}
          </h1>
          <Image
            className=" mx-auto mt-6 border border-white rounded-full"
            src={data.authorImg}
            width={60}
            height={60}
            alt="author's image"
          />
          <p className=" mt-1 pb-2 text-lg max-w-[740px] mx-auto">
            {data.author}
          </p>
        </div>
      </div>
      <div className=" mx-5 max-w-[800px] md:mx-auto mt-[-100px] mb-10">
        <Image
          className=" border-4 border-white"
          src={data.image}
          alt="Hero Image"
          width={1280}
          height={720}
        />

        <div className=" blog-content">{data.description}</div>

        {/* <div className=" my-24 "> */}
        {/* <p className=" text-black font-semibold my-4"> */}
        {/* Share this article on social media */}
        {/* </p> */}
        {/* <div className=" flex"> */}
        {/* <Image src={assets.facebook_icon} alt="facebook icon" width={50} /> */}
        {/* <Image src={assets.twitter_icon} alt="facebook icon" width={50} /> */}
        {/* <Image src={assets.linkedIn_icon} alt="facebook icon" width={50} /> */}
        {/* <div className=" ml-1 mt-1 flex items-center justify-center rounded-full bg-[#FFFFFF] w-[38px] h-[38px] shadow-[-1px_1px_3px_#4B4B4B]"> */}
        {/* <Image src={assets.linkedIn_icon} alt="LinkedIn" width={20} /> */}
        {/* </div> */}
        {/* </div> */}
        {/* </div> */}
      </div>
      <Footer />
    </>
  ) : (
    <></>
  );
};

export default page;
