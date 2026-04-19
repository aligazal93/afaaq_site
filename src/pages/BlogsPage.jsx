import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { FaArrowLeftLong } from "react-icons/fa6";
import BannerApp from "../components/BannerApp";
import { useTranslation } from "react-i18next";
import axiosApp from "../utils/AxiosConfig";
import MainMenu from "../components/MainMenu";
import MainBreadcrumb from "../components/MainBreadcrumb";
import { useSelector } from "react-redux";
import SecureImage from "../components/features/SecureImage";

export default function BlogsPage() {
  const { t } = useTranslation();
  const [blogs, setBlogs] = useState([]);
  const [allTags, setAllTags] = useState([]);
  const { items } = useSelector((state) => state.AppLanguage);
  const translate = items?.file_name;

  const getAllBlogs = async () => {
    try {
      const response = await axiosApp.get("blogs");
      const blogsData = response.data.data.data;
      setBlogs(blogsData);
      const tags = [...new Set(blogsData.flatMap((blog) => blog.tags))];
      setAllTags(tags);
    } catch (error) {
      console.error(error);
    }
  };

  useEffect(() => {
    getAllBlogs();
  }, []);

  return (
    <>
      <MainMenu />
      <MainBreadcrumb />
      <div className="blogsPage py-10 bg-gray-50">
        <div className="container mx-auto px-4">
          <h3 className="text-2xl font-semibold mb-6">{t("our_blogs")}</h3>
          <div className="flex flex-col md:flex-row gap-6">
            {/* Main Blogs */}
            <div className="md:w-2/3 grid grid-cols-1 md:grid-cols-2 gap-6">
              {blogs.map((blog) => (
                <div
                  key={blog.id}
                  className="bg-white rounded-lg shadow p-4 flex flex-col"
                >
                  <Link to={`/blogs/${blog.id}`}>
                    <SecureImage
                      src={blog.image}
                      alt=""
                      className="rounded-md mb-4"
                    />
                  </Link>
                  <h3 className="text-custom16 font-semibold mb-2 leading-relaxed">
                    {blog.title}
                  </h3>
                  <p className="text-gray-700 text-custom14 mb-4 leading-relaxed line-clamp-3">
                    {blog.description.replace(/<[^>]+>/g, "")}
                  </p>
                  <Link
                    to={`/blogs/${blog.id}`}
                    className="text-primary font-[700] flex text-custom14 items-center gap-1  mt-auto"
                  >
                    {translate?.readArticle} <FaArrowLeftLong />
                  </Link>
                </div>
              ))}
            </div>

            {/* Tags Sidebar */}
            <div className="md:w-1/3 bg-white rounded-lg shadow p-4">
              <h3 className="text-lg font-semibold mb-4">{translate?.tags}</h3>
              <ul className="flex flex-wrap gap-2">
                {allTags.map((tag, index) => (
                  <li
                    key={index}
                    className="bg-gray-200 text-gray-800 px-3 py-1 rounded-full text-sm"
                  >
                    {tag}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
      <BannerApp />
    </>
  );
}
