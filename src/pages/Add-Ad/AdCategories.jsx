import React, { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { useDispatch, useSelector } from "react-redux";
import { getAllCategories } from "../../slices/Categories";
import { getLanguageFiles } from "../../slices/AppLanguage";
import { FaAngleLeft } from "react-icons/fa";

export default function AdCategories({ onSelectCategory }) {
  const { t } = useTranslation();
  const dispatch = useDispatch();
  const { items } = useSelector((state) => state.categories);
  const { items: languageItems } = useSelector((state) => state.AppLanguage);
  const translate = languageItems?.file_name;

  useEffect(() => {
    dispatch(getLanguageFiles());
    dispatch(getAllCategories());
  }, [dispatch]);

  return (
    <div className="w-full">
      <h1 className="text-custom16 font-[500] mb-6">
        {translate?.allCategories}
      </h1>

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
        {items.map((cat, index) => (
          <div
            key={index}
            onClick={() => onSelectCategory(cat)}
            className="flex cursor-pointer p-4 gap-2 items-center transition  justify-between"
          >
            <div className="flex items-center gap-3">
              <img
                src={cat.image}
                alt={cat.name}
                className="w-10 h-10 object-cover mb-2 rounded-md"
              />
              <h3 className="text-custom14 font-[700] text-secondary">
                {cat.translated_name || cat.name}
              </h3>
            </div>
            <FaAngleLeft />
          </div>
        ))}
      </div>
    </div>
  );
}
