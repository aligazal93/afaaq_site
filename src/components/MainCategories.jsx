import React, { useEffect, useMemo } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Helmet } from "react-helmet-async";
import CategoryCard from "./features/CategoryCard";
import { getAllCategories } from "../slices/Categories";
import MainCategoriesSkeleton from "./loading/MainCategoryLoading";

export default function MainCategories() {
  const dispatch = useDispatch();

  const { items = [], loading } = useSelector((state) => state.categories);
  const { items: languageItems } = useSelector((state) => state.AppLanguage);

  const translate = languageItems?.file_name;
  const languageCode = languageItems?.code || "en";
  const direction = languageCode === "ar" ? "rtl" : "ltr";

  useEffect(() => {
    dispatch(getAllCategories());
  }, [dispatch, languageCode]);

  const visibleCategories = useMemo(() => {
    return items.slice(0, 10);
  }, [items]);

  const categoriesSchema = useMemo(() => {
    return {
      "@context": "https://schema.org",
      "@type": "ItemList",
      numberOfItems: visibleCategories.length,
      itemListElement: visibleCategories.map((cat, index) => ({
        "@type": "ListItem",
        position: index + 1,
        url: cat.url || `/categories/${cat.slug}`,
        name: languageCode === "ar" ? cat.translated_name : cat.name,
      })),
    };
  }, [visibleCategories, languageCode]);

  if (loading && !items.length) {
    return <MainCategoriesSkeleton />;
  }

  return (
    <>
      <Helmet>
        <script type="application/ld+json">
          {JSON.stringify(categoriesSchema)}
        </script>
      </Helmet>

      <section className="container">
        <div className="py-8">
          <h3 className="text-custom18 font-[700] text-gray-800">
            {translate?.allCategories || "All Categories"}
          </h3>
        </div>

        <div
          className="flex gap-4 overflow-x-auto pb-2 scrollbar-hide"
          dir={direction}
        >
          {visibleCategories.map((item) => (
            <div key={item.id} className="flex-shrink-0 w-36">
              <CategoryCard
                pic={item.image}
                item={item}
                title={languageCode === "ar" ? item.translated_name : item.name}
              />
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
