import React, { useEffect, useState } from "react";
import MainMenu from "../components/MainMenu";
import { FaEye } from "react-icons/fa6";
import { HiCalendarDateRange } from "react-icons/hi2";
import { Link, useParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import axiosApp from "../utils/AxiosConfig";
import LoadingCard from "../components/LoadingCard";
import SecureImage from "../components/features/SecureImage";
import { useSelector } from "react-redux";

export default function BlogDetails() {
  const { t } = useTranslation();
  const { id } = useParams();
  const [blog, setBlog] = useState(null);
  const [otherBlogs, setOtherBlogs] = useState([]);
  const { items } = useSelector((state) => state.AppLanguage);
  const translate = items?.file_name;

  const getBlogDetails = async () => {
    try {
      const response = await axiosApp.get("blogs", { params: { id } });
      const blogsArray = response.data.data.data;
      if (blogsArray.length > 0) setBlog(blogsArray[0]);
      setOtherBlogs(response.data.other_blogs || []);
    } catch (error) {
      console.error(error);
    }
  };

  useEffect(() => {
    getBlogDetails();
  }, [id]);

  if (!blog) return <LoadingCard />;

  return (
    <>
      <MainMenu />
      <div className="blogDetails py-10 bg-gray-50">
        <div className="container mx-auto px-4 flex flex-col md:flex-row gap-6">
          {/* Main Content */}
          <div className="md:w-2/3 flex flex-col gap-6">
            <h2 className="text-custom16 text-secondary font-bold">
              {blog.title}
            </h2>
            <div className="flex items-center gap-4 text-gray-600">
              <div className="flex items-center text-custom14 gap-1">
                <FaEye /> <span className="text-custom12">{blog.views}</span>
              </div>
              <div className="flex items-center gap-1">
                <HiCalendarDateRange />{" "}
                <span className="text-custom12">
                  {new Date(blog.created_at).toLocaleDateString()}
                </span>
              </div>
            </div>
            <SecureImage
              className="rounded-md w-full mt-4"
              src={blog.image}
              alt={blog.title}
            />
            <div
              className="prose text-custom14 leading-relaxed max-w-full mt-4"
              dangerouslySetInnerHTML={{ __html: blog.description }}
            />
          </div>

          <div className="md:w-1/3 flex flex-col gap-4">
            <h3 className="text-xl font-semibold mb-2">
              {translate?.relatedArticle}
            </h3>
            {otherBlogs.map((item) => (
              <Link
                key={item.id}
                to={`/blogs/${item.id}`}
                className="flex gap-3 items-center bg-white p-3 rounded shadow hover:bg-gray-50"
              >
                <SecureImage
                  src={item.image}
                  alt={item.title}
                  className="w-20 h-20 object-cover rounded"
                />
                <span className="text-gray-800 font-medium">{item.title}</span>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}
