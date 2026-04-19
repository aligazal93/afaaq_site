import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { IoIosArrowDown } from "react-icons/io";
import { FaHome } from "react-icons/fa";
import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router-dom";

import { getAllCategories } from "../slices/Categories";
import MainMenuSkeleton from "./loading/MainMenuLoading";
import SecureImage from "./features/SecureImage";

export default function MainMenu() {
  const dispatch = useDispatch();
  const menuRef = useRef(null);

  const [activeIndex, setActiveIndex] = useState(null);

  const { items = [], loading } = useSelector((state) => state.categories);
  const { items: languageItems } = useSelector((state) => state.AppLanguage);

  const languageCode =
    languageItems?.code || localStorage.getItem("appLanguage") || "ar";
  const translate = languageItems?.file_name || {};

  useEffect(() => {
    if (!items.length) {
      dispatch(getAllCategories());
    }
  }, [dispatch, items.length]);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setActiveIndex(null);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const visibleItems = useMemo(() => items.slice(0, 8), [items]);
  const moreItems = useMemo(() => items.slice(8), [items]);

  const openDropdown = useCallback((index) => {
    setActiveIndex(index);
  }, []);

  const closeDropdown = useCallback(() => {
    setActiveIndex(null);
  }, []);

  if (loading && !items.length) {
    return <MainMenuSkeleton />;
  }

  return (
    <nav
      ref={menuRef}
      className="bg-white shadow-md hidden h-[60px] lg:flex justify-center relative"
    >
      <ul className="flex gap-4 px-4 py-5 justify-center relative">
        <li className="relative pb-[50px]">
          <Link
            to="/"
            className="flex items-center gap-1 pb-[50px] font-[500] text-custom14 hover:text-primary"
          >
            <FaHome className="text-primary" />
            {languageCode === "ar" ? "الرئيسية" : "Home"}
          </Link>
        </li>

        {visibleItems.map((item, index) => {
          const hasSubcategories =
            Array.isArray(item.subcategories) && item.subcategories.length > 0;

          const itemTitle =
            languageCode === "ar" ? item.translated_name : item.name;

          return (
            <li
              key={item.id}
              className="relative pb-[50px]"
              onMouseEnter={() => hasSubcategories && openDropdown(index)}
              onMouseLeave={() => hasSubcategories && closeDropdown()}
            >
              {hasSubcategories ? (
                <button
                  type="button"
                  className="flex items-center gap-1 pb-[50px] font-[500] text-custom14 cursor-pointer hover:text-primary"
                  onClick={() =>
                    setActiveIndex((prev) => (prev === index ? null : index))
                  }
                >
                  <span>{itemTitle}</span>
                  <IoIosArrowDown />
                </button>
              ) : (
                <Link
                  to={`/categories/${item.slug || item.id}`}
                  className="flex items-center gap-1 pb-[50px] font-[500] text-custom14 hover:text-primary"
                >
                  {itemTitle}
                </Link>
              )}

              {hasSubcategories && activeIndex === index && (
                <div className="fixed top-[155px] left-1/2 z-50 w-[1000px] max-w-[95vw] -translate-x-1/2 transform rounded-md border bg-white p-4 shadow-lg">
                  <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
                    <Link
                      to={`/categories/${item.slug || item.id}`}
                      className="col-span-full font-[500] text-custom12 hover:text-primary"
                    >
                      {languageCode === "ar"
                        ? `${translate?.seeAllIn || "عرض الكل في"} ${
                            item.translated_name
                          }`
                        : `${translate?.seeAllIn || "See all in"} ${item.name}`}
                    </Link>

                    {item.subcategories.slice(0, 16).map((sub) => (
                      <Link
                        key={sub.id}
                        to={`/categories/${sub.slug || sub.id}`}
                        className="flex items-center gap-2 text-custom12 hover:text-primary"
                      >
                        <SecureImage
                          src={sub.image}
                          alt={
                            languageCode === "ar"
                              ? sub.translated_name
                              : sub.name
                          }
                          className="h-5 w-5 rounded-md object-contain"
                          width={20}
                          height={20}
                          loading="lazy"
                          priority={false}
                          quality={60}
                          useSrcSet={false}
                        />
                        {languageCode === "ar" ? sub.translated_name : sub.name}
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </li>
          );
        })}

        {moreItems.length > 0 && (
          <li
            className="relative pb-[50px]"
            onMouseEnter={() => openDropdown("more")}
            onMouseLeave={closeDropdown}
          >
            <button
              type="button"
              className="flex items-center gap-1 font-[500] text-custom14 cursor-pointer hover:text-primary"
              onClick={() =>
                setActiveIndex((prev) => (prev === "more" ? null : "more"))
              }
            >
              <span>{translate?.other || "Other"}</span>
              <IoIosArrowDown />
            </button>

            {activeIndex === "more" && (
              <div className="absolute left-0 top-[40px] z-50 w-max rounded-md border bg-white p-4 shadow-lg">
                <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
                  {moreItems.map((item) => (
                    <Link
                      key={item.id || item.slug}
                      to={`/categories/${item.slug || item.id}`}
                      className="text-custom12 hover:text-primary"
                    >
                      {languageCode === "ar" ? item.translated_name : item.name}
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </li>
        )}
      </ul>
    </nav>
  );
}
