import React, { useEffect, useRef, useState } from "react";
import { FaChevronDown } from "react-icons/fa";
import { useDispatch, useSelector } from "react-redux";
import { getLanguageFiles } from "../slices/AppLanguage";
import { getAllCategories } from "../slices/Categories";
import { getAllSettings } from "../slices/Settings";
import LoadingCard from "./LoadingCard"; // لودر خفيف

export default function AppLanguage() {
  const [isOpen, setIsOpen] = useState(false);
  const [selectedLang, setSelectedLang] = useState("ar");
  const [loadingLang, setLoadingLang] = useState(false);
  const selectRef = useRef(null);
  const dispatch = useDispatch();

  useEffect(() => {}, [dispatch]);

  const languagesItem = useSelector(
    (state) => state.settings.items.languages || []
  );

  useEffect(() => {
    dispatch(getAllCategories());
    dispatch(getAllSettings());
    dispatch(getLanguageFiles());
  }, [dispatch]);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (selectRef.current && !selectRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("click", handleClickOutside);
    return () => document.removeEventListener("click", handleClickOutside);
  }, []);

  useEffect(() => {
    if (!languagesItem.length) return; // ما تعملش حاجة لو لسه فاضي

    const savedLang =
      localStorage.getItem("appLanguage") || languagesItem[0].code;

    // غير لو مختلف عن الحالي
    if (savedLang !== selectedLang) {
      setSelectedLang(savedLang);
      document.documentElement.lang = savedLang;
      document.documentElement.dir = savedLang === "ar" ? "rtl" : "ltr";
    }
  }, [languagesItem, selectedLang]);

  const selectedOption =
    languagesItem.find((opt) => opt.code === selectedLang) || languagesItem[0];

  const switchLanguage = async (langCode) => {
    if (langCode === selectedLang) return;

    setLoadingLang(true);
    setSelectedLang(langCode);
    localStorage.setItem("appLanguage", langCode);
    document.documentElement.lang = langCode;
    document.documentElement.dir = langCode === "ar" ? "rtl" : "ltr";

    try {
      await dispatch(getLanguageFiles());
    } catch (err) {
      console.error(err);
    }

    setLoadingLang(false);
    setIsOpen(false);
  };

  if (languagesItem.length <= 1) return null;

  return (
    <div
      className="relative w-full sm:w-full xl:w-[70px] mt-[0px]"
      ref={selectRef}
    >
      <div
        className="flex items-center justify-between bg-white border border-gray-300 rounded-md p-2 cursor-pointer shadow-sm hover:shadow-md"
        onClick={() => setIsOpen(!isOpen)}
      >
        <div className="flex items-center gap-2">
          {selectedOption?.image && (
            <img
              src={selectedOption.image}
              alt={selectedOption.name}
              className="w-5 h-5 rounded-full"
            />
          )}
          {/* <span className="text-custom10 font-[500]">
            {loadingLang ? <LoadingCard /> : selectedOption?.name || "Language"}
          </span> */}
        </div>
        <FaChevronDown
          className={`text-custom12 text-secondary ml-2 transition-transform duration-200 ${
            isOpen ? "rotate-180" : ""
          }`}
        />
      </div>

      {isOpen && !loadingLang && (
        <div className="absolute mt-1 w-full bg-white border border-gray-300 rounded-md shadow-lg z-50 overflow-hidden">
          {languagesItem.map((opt) => (
            <div
              key={opt.id}
              className="flex items-center gap-2 p-2 cursor-pointer hover:bg-blue-500 hover:text-white transition-colors"
              onClick={() => switchLanguage(opt.code)}
            >
              {opt.image && (
                <img
                  src={opt.image}
                  alt={opt.name}
                  className="w-5 h-5 block mx-auto rounded-full"
                />
              )}
              {/* <span className="text-custom10 font-[500]">{opt.name}</span> */}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
