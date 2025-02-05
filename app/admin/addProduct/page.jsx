// "use client";

// import { assets } from "@/assets/assets";
// import axios from "axios";
// import Image from "next/image";
// import { useState } from "react";
// import { toast } from "react-toastify";

// const page = () => {
//   const [image, setImage] = useState(false);
//   const [data, setData] = useState({
//     title: "",
//     description: "",
//     category: "Startup",
//     author: "unknown",
//     authorImg: "/author_img.png",
//   });

//   const onChageHandler = (e) => {
//     const name = e.target.name;
//     const value = e.target.value;
//     setData((data) => ({ ...data, [name]: value }));
//     console.log(data);
//   };
//   const onSubmitHandler = async (e) => {
//     e.preventDefault();
//     const formData = new FormData();
//     formData.append("title", data.title);
//     formData.append("description", data.description);
//     formData.append("category", data.category);
//     formData.append("author", data.author);
//     formData.append("authorImg", data.authorImg);
//     formData.append("image", image);
//     const response = await axios.post("/api/blog", formData);
//     if (response.data.success) {
//       toast.success(response.data.msg);
//       setImage(false);
//       setData({
//         title: "",
//         description: "",
//         category: "Startup",
//         author: "unknown",
//         authorImg: "/author_img.png",
//       });
//     } else {
//       toast.error("Error");
//     }
//   };
//   return (
//     <>
//       <form onSubmit={onSubmitHandler} className=" pt-5 px-5 sm:pt-12 sm:pl-16">
//         <p className=" text-xl">Upload thumbnail</p>
//         <label htmlFor="image">
//           <Image
//             className="mt-4"
//             alt="upload icon"
//             src={image ? URL.createObjectURL(image) : assets.upload_area}
//             width={140}
//             height={70}
//           />
//         </label>
//         <input
//           onChange={(e) => setImage(e.target.files[0])}
//           type="file"
//           id="image"
//           hidden
//           required
//         />
//         <p className=" text-xl mt-4">Blog title</p>
//         <input
//           name="title"
//           onChange={onChageHandler}
//           value={data.title}
//           type="text"
//           placeholder="Type here..."
//           required
//           className=" w-full sm:w-[500px] mt-4 px-4 py-3 border outline-none"
//         />
//         <p className=" text-xl mt-6">Blog description</p>
//         <textarea
//           name="description"
//           onChange={onChageHandler}
//           value={data.description}
//           type="text"
//           placeholder="Write content here"
//           rows={6}
//           required
//           className=" w-full sm:w-[500px] mt-4 px-4 py-3 border outline-none"
//         />
//         <p className=" text-xl mt-6">Blog category</p>
//         <select
//           name="category"
//           onChange={onChageHandler}
//           value={data.category}
//           className=" w-40 mt-4 px-4 py-3 border text-gray-500 outline-none"
//         >
//           <option value="Startup">Startup</option>
//           <option value="Technology">Technology</option>
//           <option value="Lifestyle">Lifestyle</option>
//         </select>
//         <br />
//         <button type="submit" className=" mt-8 w-40 h-12 bg-black text-white">
//           Add
//         </button>
//       </form>
//     </>
//   );
// };

// export default page;

"use client";
import { assets } from "@/assets/assets";
import axios from "axios";
import Image from "next/image";
import { useRef, useState } from "react";
import { toast } from "react-toastify";

const page = () => {
  const [image, setImage] = useState(false);
  const [data, setData] = useState({
    title: "",
    description: "",
    category: "Startup",
    author: "unknown",
    authorImg: "/author_img.png",
  });

  const fileInputRef = useRef(null);

  const onChageHandler = (e) => {
    const name = e.target.name;
    const value = e.target.value;
    setData((data) => ({ ...data, [name]: value }));
    console.log(data);
  };

  const onSubmitHandler = async (e) => {
    e.preventDefault();
    const formData = new FormData();
    formData.append("title", data.title);
    formData.append("description", data.description);
    formData.append("category", data.category);
    formData.append("author", data.author);
    formData.append("authorImg", data.authorImg);
    formData.append("image", image);
    const response = await axios.post("/api/blog", formData);
    if (response.data.success) {
      toast.success(response.data.msg);
      setImage(false);
      setData({
        title: "",
        description: "",
        category: "Startup",
        author: "unknown",
        authorImg: "/author_img.png",
      });
      // UPDATED: Reset the file input using the ref
      if (fileInputRef.current) fileInputRef.current.value = "";
    } else {
      toast.error("Error");
    }
  };

  return (
    <>
      <form onSubmit={onSubmitHandler} className="pt-5 px-5 sm:pt-12 sm:pl-16">
        <p className="text-xl">Upload thumbnail</p>
        <label htmlFor="image">
          <Image
            className="mt-4"
            alt="upload icon"
            src={image ? URL.createObjectURL(image) : assets.upload_area}
            width={140}
            height={70}
          />
        </label>
        <input
          ref={fileInputRef}
          onChange={(e) => setImage(e.target.files[0])}
          type="file"
          id="image"
          hidden
          required
        />
        <p className="text-xl mt-4">Blog title</p>
        <input
          name="title"
          onChange={onChageHandler}
          value={data.title}
          type="text"
          placeholder="Type here..."
          required
          className="w-full sm:w-[500px] mt-4 px-4 py-3 border outline-none"
        />
        <p className="text-xl mt-6">Blog description</p>
        <textarea
          name="description"
          onChange={onChageHandler}
          value={data.description}
          type="text"
          placeholder="Write content here"
          rows={6}
          required
          className="w-full sm:w-[500px] mt-4 px-4 py-3 border outline-none"
        />
        <p className="text-xl mt-6">Blog category</p>
        <select
          name="category"
          onChange={onChageHandler}
          value={data.category}
          className="w-40 mt-4 px-4 py-3 border text-gray-500 outline-none"
        >
          <option value="Startup">Startup</option>
          <option value="Technology">Technology</option>
          <option value="Lifestyle">Lifestyle</option>
        </select>
        <br />
        <button type="submit" className="mt-8 w-40 h-12 bg-black text-white">
          Add
        </button>
      </form>
    </>
  );
};

export default page;
