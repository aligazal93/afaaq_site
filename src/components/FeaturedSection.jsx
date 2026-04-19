import React, { useEffect, useState } from "react";
import axiosApp from "../utils/AxiosConfig";
import { useDispatch, useSelector } from "react-redux";
import NotDataFound from "./NoDataFound";
import { toggleFavorite } from "../slices/Favorite";
import ProductCard from "./features/ProductCard";
import FeaturedSectionSkeleton from "./loading/FeaturedSectionLoading";
import SecureImage from "./features/SecureImage";

export default function FeaturedSection() {
  const dispatch = useDispatch();

  const [featuredSections, setFeaturedSections] = useState([]);
  const [allAdsFromAPI, setAllAdsFromAPI] = useState([]);
  const savedLanguage =
    useSelector((state) => state.AppLanguage.items?.code) || "ar";
  const { longitude, latitude } = useSelector((state) => state.location);
  const { items } = useSelector((state) => state.AppLanguage);

  const [loadingMore, setLoadingMore] = useState(false);
  const [loading, setLoading] = useState(true);
  const [banners, setBanners] = useState([]);
  const [loadingBanners, setLoadingBanners] = useState(true);
  const translate = items?.file_name;
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const handleAddToFavorite = async (product) => {
    try {
      await dispatch(toggleFavorite(product));
    } catch (error) {
      console.error("فشل في إضافة المنتج إلى المفضلة:", error);
    }
  };

  const getFeaturedSections = async () => {
    setLoading(true);

    try {
      const payload = {
        latitude: latitude || "",
        longitude: longitude || "",
        radius: latitude && longitude ? 100 : "",
      };

      const response = await axiosApp.get("get-featured-section", {
        params: payload,
        headers: {
          "Content-Language": savedLanguage,
        },
      });

      setFeaturedSections(
        Array.isArray(response.data?.data) ? response.data.data : []
      );
    } catch (error) {
      console.error("Error fetching featured sections:", error);
      setFeaturedSections([]);
    } finally {
      setLoading(false);
    }
  };

  const getAllAds = async (page = 1) => {
    setLoadingMore(true);
    try {
      const response = await axiosApp.get("get-item", {
        params: { sort_by: "new-to-old", limit: "16", page },
      });

      const fetchedItems = Array.isArray(response.data?.data?.data)
        ? response.data.data.data
        : [];

      if (page === 1) {
        setAllAdsFromAPI(fetchedItems);
      } else {
        setAllAdsFromAPI((prev) => [...prev, ...fetchedItems]);
      }

      setCurrentPage(response.data?.data?.current_page || 1);
      setTotalPages(response.data?.data?.last_page || 1);
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingMore(false);
    }
  };

  const getAllBanners = async () => {
    setLoadingBanners(true);
    try {
      const response = await axiosApp.get("banners");

      const bannerData = Array.isArray(response.data?.data)
        ? response.data.data
        : [];

      setBanners(bannerData);
    } catch (err) {
      console.error("Error fetching banners:", err);
      setBanners([]);
    } finally {
      setLoadingBanners(false);
    }
  };

  useEffect(() => {
    getFeaturedSections();
    getAllAds(1);
    getAllBanners();
  }, [latitude, longitude, savedLanguage]);

  if (loading) return <FeaturedSectionSkeleton />;

  return (
    <div className="featuredSection py-6">
      <div className="max-w-7xl mx-auto px-4">
        {featuredSections.map((section, index) => {
          const sectionProducts = Array.isArray(section?.section_data)
            ? section.section_data
            : [];

          const currentBanner = banners[index];
          const shouldShowBanner = !!currentBanner?.image;

          return (
            <React.Fragment key={section.id || index}>
              <div className="mb-12">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="text-secondary font-bold text-lg">
                    {items?.code === "ar"
                      ? section.translated_name
                      : section.title}
                  </h3>
                </div>

                {sectionProducts.length === 0 ? (
                  <NotDataFound />
                ) : (
                  <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4">
                    {sectionProducts.slice(0, 4).map((product) => (
                      <ProductCard
                        key={`featured-${section.id}-${product.id}`}
                        pic={product.image}
                        price={product.price}
                        name={product.name}
                        updateAt={product.updated_at}
                        city={product.city}
                        state={product.state}
                        productId={product.id}
                        slug={product.slug}
                        isFeatured={product.is_feature}
                        onToggleFavorite={() => handleAddToFavorite(product)}
                      />
                    ))}
                  </div>
                )}
              </div>

              {shouldShowBanner && (
                <div
                  className="relative w-full mb-6 rounded-2xl overflow-hidden bg-gray-200"
                  style={{
                    aspectRatio: "16/9",
                    maxHeight: "500px",
                  }}
                >
                  <SecureImage
                    src={currentBanner.image}
                    alt={`banner-${index}`}
                    priority={index === 0}
                    className="absolute inset-0 w-full h-full object-cover transition-opacity duration-500"
                    fallback="/images/placeholder.png"
                    loading={index === 0 ? "eager" : "lazy"}
                    width={1280}
                    height={720}
                    sizes="(max-width: 768px) 100vw, 1280px"
                    quality={65}
                    responsiveWidths={[640, 768, 1024, 1280]}
                  />
                </div>
              )}
            </React.Fragment>
          );
        })}
      </div>
    </div>
  );
}
