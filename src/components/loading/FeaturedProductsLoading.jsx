import React from 'react';
import { Swiper, SwiperSlide } from 'swiper/react';
import 'swiper/css';

export default function FeaturedProductsSkeleton({ direction = 'rtl' }) {
  return (
    <div className="py-8">
      <div className="container mx-auto px-4">
        {/* Title Skeleton */}
        <div className="mb-6">
          <div className="h-[22px] w-[200px] bg-gray-200 rounded animate-pulse" />
        </div>

        <Swiper
          dir={direction}
          slidesPerView={4}
          spaceBetween={20}
          breakpoints={{
            0: { slidesPerView: 2, spaceBetween: 8 },
            576: { slidesPerView: 2, spaceBetween: 10 },
            768: { slidesPerView: 2, spaceBetween: 12 },
            992: { slidesPerView: 3, spaceBetween: 15 },
            1200: { slidesPerView: 4, spaceBetween: 20 },
          }}
        >
          {[...Array(6)].map((_, index) => (
            <SwiperSlide key={index}>
              <div className="bg-white rounded-xl shadow-sm p-3 animate-pulse">
                {/* Image */}
                <div className="w-full h-[180px] bg-gray-200 rounded-lg mb-4" />

                {/* Title */}
                <div className="h-[14px] bg-gray-200 rounded w-3/4 mb-2" />
                <div className="h-[14px] bg-gray-200 rounded w-1/2 mb-3" />

                {/* Price */}
                <div className="h-[16px] bg-gray-200 rounded w-1/3" />
              </div>
            </SwiperSlide>
          ))}
        </Swiper>
      </div>
    </div>
  );
}
