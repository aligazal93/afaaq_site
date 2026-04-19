import React, { useEffect, useState, useMemo } from "react";
import CategoriesBar from "../components/CategoriesBar";
import MainMenu from "../components/MainMenu";
import ProductCard from "../components/features/ProductCard";
import { useParams, Link } from "react-router-dom";
import axiosApp from "../utils/AxiosConfig";
import LoadingCard from "../components/LoadingCard";
import NotDataFound from "../components/NoDataFound";
import { useTranslation } from "react-i18next";
import { toggleFavorite } from "../slices/Favorite";
import { useDispatch, useSelector } from "react-redux";
import MainBreadcrumb from "../components/MainBreadcrumb";
import FiltersAccordion from "../components/features/FilterAccordion";
import { Helmet } from "react-helmet-async";

export default function CategoriesPage() {
  const dispatch = useDispatch();
  const { slug } = useParams();

  const [products, setProducts] = useState([]);
  const [categoryData, setCategoryData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [visibleSubcategories, setVisibleSubcategories] = useState(6);

  const settings = useSelector((state) => state.settings.items);
  const { items: categories } = useSelector((state) => state.categories);
  const { items } = useSelector((state) => state.AppLanguage);

  const { t } = useTranslation();

  const [filters, setFilters] = useState({
    state_id: "",
    budget: { min: "", max: "" },
    posted_since: "",
    sort_by: "",
  });

  const translate = items?.file_name || {};

  const activeCategory = useMemo(() => {
    return (
      categories.find(
        (cat) => cat.slug === slug || cat.translated_slug === slug
      ) ||
      categories
        .flatMap((cat) => cat.subcategories || [])
        .find((sub) => sub.slug === slug || sub.translated_slug === slug)
    );
  }, [categories, slug]);

  const finalCategory = activeCategory || categoryData;

  const categoryName = finalCategory
    ? items?.code === "ar"
      ? finalCategory.translated_name || finalCategory.name
      : finalCategory.name
    : "";

  const getCategory = async () => {
    try {
      const res = await axiosApp.get("get-categories", {
        params: { slug: finalCategory?.slug },
      });
      setCategoryData(res.data?.data || res.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    if (!finalCategory) getCategory();
  }, [finalCategory]);

  const getProducts = async (pageNumber = 1, append = false) => {
    if (!finalCategory?.id) return;
    try {
      setLoading(true);
      const response = await axiosApp.get("get-item", {
        params: {
          category_id: finalCategory?.id,
          country: filters?.country_name || "",
          state: filters?.state_name || "",
          min_price: filters?.min_price || "",
          max_price: filters?.max_price || "",
          posted_since: filters?.posted_since || "",
          sort_by: filters?.sort_by || "",
          page: pageNumber,
        },
      });
      const data = response.data?.data;
      setTotalPages(data?.last_page || 1);
      if (append) {
        setProducts((prev) => [...prev, ...(data?.data || [])]);
      } else {
        setProducts(data?.data || []);
      }
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (finalCategory?.id) {
      setPage(1);
      getProducts(1, false);
    }
  }, [slug, filters, finalCategory?.id]);

  const handleLoadMore = () => {
    if (page < totalPages) {
      const nextPage = page + 1;
      setPage(nextPage);
      getProducts(nextPage, true);
    }
  };

  const handleFilterChange = (newFilter) => {
    setFilters((prev) => ({ ...prev, ...newFilter }));
  };

  const subCategories = useMemo(() => {
    if (!finalCategory) return [];
    if (finalCategory?.subcategories?.length)
      return finalCategory.subcategories;
    const parentCategory = categories.find((cat) =>
      cat.subcategories?.some((sub) => sub.id === finalCategory.id)
    );
    return parentCategory?.subcategories || [];
  }, [finalCategory, categories]);

  if (!finalCategory) return <LoadingCard />;

  return (
    <>
      <Helmet>
        <title>{`${categoryName || ""} | ${
          settings?.company_name || ""
        }`}</title>
        <meta
          name="description"
          content={`كل ما يخص ${categoryName || ""} - بيع وشراء داخل ${
            settings?.site_name || ""
          }`}
        />
        <link rel="icon" type="image/png" href={settings?.favicon_icon || ""} />
        <script type="application/ld+json">
          {JSON.stringify({
            "@context": "https://schema.org",
            "@type": "ItemList",
            itemListElement: products.map((product, index) => ({
              "@type": "ListItem",
              position: index + 1,
              url: `${window.location.origin}/product/${product.slug}`,
              name: product.name,
              image: product.image || "",
              description: product.description || "",
              offers: {
                "@type": "Offer",
                priceCurrency: "SAR",
                price: product.price,
                availability: "https://schema.org/InStock",
                url: `${window.location.origin}/product/${product.slug}`,
              },
            })),
          })}
        </script>
      </Helmet>

      <MainMenu />
      <MainBreadcrumb
        categoryName={categoryName}
        categoryId={finalCategory?.id}
      />

      <div className="CategoriesPage py-10">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-12 gap-4">
            <div className="col-span-12">
              <h1 className="text-custom20 text-center font-[700] text-primary py-1">
                {categoryName}
              </h1>
              <p className="text-custom14 text-center font-[500] text-black mb-4">
                {items?.code === "ar"
                  ? finalCategory?.translated_description
                  : finalCategory?.description}
              </p>
            </div>

            {/* Right SIDE */}
            <div className="col-span-12 xl:col-span-3">
              <FiltersAccordion
                categories={categories}
                onFilterChange={handleFilterChange}
                selectedPostedSince={filters?.posted_since}
              />

              {subCategories.length > 0 && (
                <div className="mt-6">
                  <div className="grid grid-cols-2 gap-3">
                    {subCategories.slice(0, visibleSubcategories).map((sub) => (
                      <Link
                        key={sub.id}
                        to={`/categories/${sub.slug}`}
                        className="group border rounded-lg p-2 hover:shadow transition"
                      >
                        <div className="mx-auto p-2 h-[60px] w-full rounded-md overflow-hidden bg-gray-100">
                          <img
                            src={sub?.image || "../assets/images/noData.png"}
                            alt={sub?.name || ""}
                            className="w-full h-full object-contain"
                          />
                        </div>
                        <p className="mt-2 text-center text-custom12 font-[700] text-primary">
                          {items?.code === "ar"
                            ? sub?.translated_name || sub?.name
                            : sub?.name}
                        </p>
                      </Link>
                    ))}
                  </div>
                  {subCategories.length > visibleSubcategories && (
                    <button
                      onClick={() =>
                        setVisibleSubcategories((prev) => prev + 6)
                      }
                      className="mt-4 w-full text-custom12 text-primary font-semibold"
                    >
                      {translate?.loadMore || "Load More"}
                    </button>
                  )}
                </div>
              )}
            </div>

            {/* Left SIDE */}
            <div className="col-span-12 xl:col-span-9">
              <div className="flex items-center gap-2 mb-4">
                <label className="text-custom12 font-semibold">
                  {translate?.sortBy}
                </label>
                <select
                  className="border rounded p-2 text-custom12 outline-none"
                  value={filters?.sort_by || ""}
                  onChange={(e) =>
                    handleFilterChange({ sort_by: e.target.value })
                  }
                >
                  <option value="">{translate?.sortBy}</option>
                  <option value="new-to-old">
                    {translate?.newestToOldest}
                  </option>
                  <option value="old-to-new">
                    {translate?.oldestToNewest}
                  </option>
                  <option value="price-high-to-low">
                    {translate?.priceHighToLow}
                  </option>
                  <option value="price-low-to-high">
                    {translate?.priceLowToHigh}
                  </option>
                  <option value="popular_items">الأكثر شعبية</option>
                </select>
              </div>

              {loading ? (
                <LoadingCard />
              ) : products?.length === 0 ? (
                <NotDataFound />
              ) : (
                <>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
                    {products.map((product) => (
                      <ProductCard
                        key={product.id}
                        pic={product.image}
                        price={product.price}
                        name={product.name}
                        updateAt={product.updated_at}
                        city={product.city}
                        state={product.state}
                        productId={product.id}
                        slug={product.slug}
                        onToggleFavorite={() =>
                          dispatch(toggleFavorite(product))
                        }
                      />
                    ))}
                  </div>
                  {page < totalPages && (
                    <div className="flex justify-center mt-6">
                      <button
                        onClick={handleLoadMore}
                        className="bg-primary text-custom12 text-white px-6 py-2 rounded font-semibold"
                      >
                        {translate?.loadMore || "Load More"}
                      </button>
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
