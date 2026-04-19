import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { FaAnglesLeft } from "react-icons/fa6";
import { useSelector } from "react-redux";
import axiosApp from "../utils/AxiosConfig";

const MainBreadcrumb = ({ categoryName, productName, categoryId }) => {
  const { items } = useSelector((state) => state.AppLanguage);
  const translate = items?.file_name;
  const [categoriesPath, setCategoriesPath] = useState([]);

  const getCategoryPath = async (categoryId) => {
    try {
      const response = await axiosApp.get("get-parent-categories", {
        params: {
          child_category_id: categoryId,
        },
      });

      setCategoriesPath(response.data.data);
    } catch (err) {}
  };

  useEffect(() => {
    if (categoryId) {
      getCategoryPath(categoryId);
    }
  }, [categoryId]);

  return (
    <nav aria-label="breadcrumb" className="bg-gray-100 py-4">
      <div className="container mx-auto px-4">
        <ol className="flex flex-wrap items-center text-sm text-gray-600">
          <li className="flex items-center">
            <Link to="/" className="hover:text-primary">
              {translate?.home}
            </Link>
          </li>

          {categoriesPath.map((cat) => (
            <li key={cat.id} className="flex items-center">
              <span className="mx-2">
                <FaAnglesLeft className="text-gray-600 w-3 h-3" />
              </span>

              <span className="text-gray-800 font-medium">
                {cat.translated_name || cat.name}
              </span>
            </li>
          ))}

          {/* {productName && (
            <>
              <li className="flex items-center mx-2">
                <FaAnglesLeft className="text-gray-600 w-3 h-3" />
              </li>
              <li className="flex items-center">
                <span className="text-gray-800 font-medium">{productName}</span>
              </li>
            </>
          )} */}
        </ol>
      </div>
    </nav>
  );
};

export default MainBreadcrumb;
