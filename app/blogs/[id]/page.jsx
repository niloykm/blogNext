"use client";
import { assets, blog_data } from "@/assets/assets";
import Footer from "@/components/Footer";
import Image from "next/image";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";

const page = () => {
  const { id } = useParams();
  const [data, setData] = useState(null);
  const fetchBlogData = () => {
    for (let i = 0; i < blog_data.length; i++) {
      if (Number(id) === blog_data[i].id) {
        setData(blog_data[i]);
        // console.log("The blog is: ", blog_data[i]);
        break;
      }
    }
  };

  useEffect(() => {
    fetchBlogData();
  }, []);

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
            src={data.author_img}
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
        <h1 className=" my-8 text-[26px] font-semibold">Introduction:</h1>
        <p>{data.description}</p>
        <h3 className=" my-5 text-[18px] font-semibold">
          Step 1: Lorem ipsum dolor sit amet consectetur adipisicing elit.
        </h3>
        <p>
          Lorem ipsum dolor sit amet consectetur adipisicing elit. Fugit eos
          cupiditate voluptates inventore provident dicta, accusantium culpa nam
          labore eligendi?
        </p>
        <p>
          Lorem ipsum dolor sit amet consectetur adipisicing elit. Fugit eos
          cupiditate voluptates inventore provident dicta, accusantium culpa nam
          labore eligendi?
        </p>
        <h3 className=" my-5 text-[18px] font-semibold">
          Step 2: Lorem ipsum dolor sit amet consectetur adipisicing elit.
        </h3>
        <p>
          Lorem ipsum dolor sit amet consectetur adipisicing elit. Fugit eos
          cupiditate voluptates inventore provident dicta, accusantium culpa nam
          labore eligendi?
        </p>
        <p>
          Lorem ipsum dolor sit amet consectetur adipisicing elit. Fugit eos
          cupiditate voluptates inventore provident dicta, accusantium culpa nam
          labore eligendi?
        </p>
        <h3 className=" my-5 text-[18px] font-semibold">
          Step 3: Lorem ipsum dolor sit amet consectetur adipisicing elit.
        </h3>
        <p>
          Lorem ipsum dolor sit amet consectetur adipisicing elit. Fugit eos
          cupiditate voluptates inventore provident dicta, accusantium culpa nam
          labore eligendi?
        </p>
        <p>
          Lorem ipsum dolor sit amet consectetur adipisicing elit. Fugit eos
          cupiditate voluptates inventore provident dicta, accusantium culpa nam
          labore eligendi?
        </p>
        <h3 className=" my-5 text-[18px] font-semibold">
          Conclusion: Lorem ipsum dolor sit amet consectetur adipisicing elit.
        </h3>
        <p>
          Lorem ipsum dolor sit amet consectetur adipisicing elit. Cum, animi
          eligendi iste vitae debitis laudantium nam error sint sit, soluta
          itaque eveniet minus corporis veritatis corrupti ipsam quidem optio.
          Perferendis, quibusdam. Vitae cupiditate molestias repellat
          dignissimos at repellendus, inventore architecto necessitatibus ex
          cumque autem blanditiis quasi libero tempora, ipsum minima.
        </p>
        <div className=" my-24 ">
          <p className=" text-black font-semibold my-4">
            Share this article on social media
          </p>
          <div className=" flex">
            <Image src={assets.facebook_icon} alt="facebook icon" width={50} />
            <Image src={assets.twitter_icon} alt="facebook icon" width={50} />
            {/* <Image src={assets.linkedIn_icon} alt="facebook icon" width={50} /> */}
            <div className=" ml-1 mt-1 flex items-center justify-center rounded-full bg-[#FFFFFF] w-[38px] h-[38px] shadow-[-1px_1px_3px_#4B4B4B]">
              <Image src={assets.linkedIn_icon} alt="LinkedIn" width={20} />
            </div>
          </div>
        </div>
      </div>
      <Footer />
    </>
  ) : (
    <></>
  );
};

export default page;
