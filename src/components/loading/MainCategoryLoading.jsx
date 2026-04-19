import React from "react";
import { Swiper, SwiperSlide } from "swiper/react";
import "swiper/css";

export default function MainCategoriesSkeleton({ direction = "rtl" }) {
  return (
    <div className="container">
      {/* Title skeleton */}
      <div className="py-8">
        <div className="h-[22px] w-[180px] bg-gray-200 rounded animate-pulse" />
      </div>

      <Swiper
        dir={direction}
        slidesPerView={6}
        spaceBetween={20}
        breakpoints={{
          0: { slidesPerView: 2, spaceBetween: 8 },
          576: { slidesPerView: 3, spaceBetween: 10 },
          768: { slidesPerView: 4, spaceBetween: 12 },
          992: { slidesPerView: 5, spaceBetween: 15 },
          1200: { slidesPerView: 6, spaceBetween: 20 },
        }}
      >
        {[...Array(5)].map((_, index) => (
          <SwiperSlide key={index}>
            <div className="animate-pulse">
              <div className="w-full h-[120px] bg-gray-200 rounded-lg mb-3" />
              <div className="h-[14px] bg-gray-200 rounded w-3/4 mx-auto" />
            </div>
          </SwiperSlide>
        ))}
      </Swiper>
    </div>
  );
}
