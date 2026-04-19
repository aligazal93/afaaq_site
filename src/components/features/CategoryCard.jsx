import React from "react";
import { Link } from "react-router-dom";
import Logo from "../../assets/images/noData.png";
import { useSelector } from "react-redux";

export default function CategoryCard({ pic, title, item }) {
  const { items: languageItems } = useSelector((state) => state.AppLanguage);
  const translate = languageItems?.file_name;
  return (
    <div className="text-center mb-[50px]">
      <Link
        to={`/categories/${item.slug}`}
        className="text-secondary text-custom14 font-[700] flex flex-col items-center justify-between"
      >
        <div className="w-[40px] h-[40px] mb-[10px] mx-auto flex items-center justify-center bg-gray-100 rounded">
          <SecureImage
            className="max-w-full max-h-full object-contain"
            src={pic || Logo}
            alt="category image"
            width={40}
            height={40}
            preset="category"
            loading="lazy"
          />
        </div>
        <span className="text-center line-clamp-2">
          {title || translate?.noDataFound}
        </span>
      </Link>
    </div>
  );
}
