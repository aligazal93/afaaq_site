import React from "react";
import { useTranslation } from "react-i18next";
import { useSelector } from "react-redux";

export default function SubCategories({ data, onSelectSubCategory }) {
  const { t } = useTranslation();
  const { items } = useSelector((state) => state.AppLanguage);
  const translate = items?.file_name;

  return (
    <div className="w-full">
      <h1 className="text-custom16 font-[700] mb-6">
        {translate?.allCategories}
      </h1>

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
        {data.map((sub, index) => (
          <div
            key={index}
            onClick={() => onSelectSubCategory(sub)}
            className="cursor-pointer p-4 flex flex-col items-center transition"
          >
            <img
              src={sub.image}
              alt={sub.name}
              className="w-10  h-10 object-fill mb-2 rounded-md"
            />
            <h3 className="text-center text-sm font-medium text-gray-800">
              {sub.translated_name || sub.name}
            </h3>
          </div>
        ))}
      </div>
    </div>
  );
}
