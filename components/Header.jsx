import { assets } from "@/assets/assets";
import axios from "axios";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { toast } from "react-toastify";

const Header = () => {
  const [email, setEmail] = useState("");
  const onSubmitHandler = async (e) => {
    e.preventDefault();
    const formData = new FormData();
    formData.append("email", email);
    const response = await axios.post("/api/email", formData);
    if (response.data.success) {
      toast.success(response.data.msg);
      setEmail("");
    } else {
      toast.error("Error");
    }
  };
  return (
    <>
      <div className=" py-5 px-5 md:px-12 lg:px-28">
        <div className=" flex justify-between items-center ">
          <Link className=" hover:cursor-pointer" href={"/"}>
            <Image
              src={assets.logo}
              width={180}
              alt="Logo"
              className=" w-[130px] sm:w-auto"
            />
          </Link>
          <button className=" flex items-center gap-2 font-medium py-1 px-3 sm:py-3 sm:px-6 border border-solid border-black shadow-[-7px_7px_0px_#000000]">
            <Image src={assets.arrow} alt="arrow button" className=" " />
            Get started
          </button>
        </div>
        <div className=" text-center my-8 ">
          <h1 className=" text-3xl sm:text-5xl font-medium ">Latest Blogs</h1>
          <p className=" mt-10 max-w-[740px] m-auto text-xs sm:text-base">
            Lorem ipsum dolor sit amet consectetur adipisicing elit. Quasi
            obcaecati voluptates est at quo hic, vel expedita? Iste sed eum
            corrupti a dolore, hic dolorem aut inventore doloribus esse harum?
          </p>
          <form
            onSubmit={onSubmitHandler}
            className=" flex justify-between max-w-[500px] scale-75 sm:scale-100 mx-auto mt-10 border border-black shadow-[-7px_7px_0px_#000000]"
          >
            <input
              onChange={(e) => setEmail(e.target.value)}
              value={email}
              type="email"
              placeholder="Enter your email"
              className=" pl-4 outline-none"
            />
            <button
              type="submit"
              className=" border-l border-black py-4 px-4 sm:px-8 hover:bg-gray-700 hover:text-white active:bg-gray-600 active:text-white"
            >
              Subscribe
            </button>
          </form>
        </div>
      </div>
    </>
  );
};

export default Header;
