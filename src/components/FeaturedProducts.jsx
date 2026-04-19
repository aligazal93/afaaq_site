import React, { useEffect, useState } from "react";
import { Swiper, SwiperSlide } from "swiper/react";
import "swiper/css";
import { Autoplay, Navigation } from "swiper/modules";
import ProductCard from "./features/ProductCard";
import axiosApp from "../utils/AxiosConfig";
import { useTranslation } from "react-i18next";
import i18next from "i18next";

import LoadingCard from "./LoadingCard";
import { useDispatch, useSelector } from "react-redux";
import { toggleFavorite } from "../slices/Favorite";
import FeaturedProductsSkeleton from "./loading/FeaturedProductsLoading";

export default function FeaturedProducts() {
  const [items, setItems] = useState([]);
  const { items: languageItems } = useSelector((state) => state.AppLanguage);

  const [loading, setLoading] = useState(true);
  const dispatch = useDispatch();

  const [direction, setDirection] = useState(
    languageItems.code === "ar" ? "rtl" : "ltr",
  );
  const translate = languageItems?.file_name;

  useEffect(() => {
    if (languageItems?.code) {
      setDirection(languageItems.code === "ar" ? "rtl" : "ltr");
    }
  }, [languageItems]);

  const handleAddToFavorite = async (product) => {
    try {
      await dispatch(toggleFavorite(product));
    } catch (error) {
      console.error("فشل في إضافة المنتج إلى المفضلة:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const fetchFeatured = async () => {
      try {
        const res = await axiosApp.get("get-item", {
          params: { status: "featured", sort_by: "new-to-old" },
        });
        const data = res.data.data.data || [];
        setItems(data);
      } catch (err) {
        console.error("Error fetching featured items:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchFeatured();
  }, []);

  if (loading) return <FeaturedProductsSkeleton />;

  return (
    <div className="py-8">
      <div className="container mx-auto px-4">
        <div className="mb-6 ">
          <h3 className="text-custom18 font-[700] text-gray-800">
            {translate?.featured}
          </h3>
        </div>
        {items.length === 0 && (
          <div className="text-center py-8 text-gray-600">
            {translate?.noDataFound}
          </div>
        )}
        <Swiper
          key={direction}
          dir={direction}
          modules={[Autoplay, Navigation]}
          loop={true}
          autoplay={{ delay: 5000, disableOnInteraction: false }}
          navigation={true}
          breakpoints={{
            0: { slidesPerView: 2, spaceBetween: 5 },
            576: { slidesPerView: 2, spaceBetween: 10 },
            768: { slidesPerView: 2, spaceBetween: 12 },
            992: { slidesPerView: 3, spaceBetween: 15 },
            1200: { slidesPerView: 4, spaceBetween: 20 },
          }}
        >
          {items.map((item) => (
            <SwiperSlide key={item.id}>
              <ProductCard
                pic={item.image}
                price={item.price}
                name={item.name}
                updateAt={item.updated_at}
                city={item.city}
                state={item.state}
                productId={item.id}
                slug={item.slug}
                isFeatured={item.is_feature}
                onToggleFavorite={() => handleAddToFavorite(item)}
              />
            </SwiperSlide>
          ))}
        </Swiper>
      </div>
    </div>
  );
}
