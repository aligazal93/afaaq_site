import React, { useRef, useState } from "react";
import { Swiper, SwiperSlide } from "swiper/react";
import { Pagination } from "swiper/modules";
import "swiper/css";
import "swiper/css/pagination";

import SecureImage from "./features/SecureImage";
import SliderSkeleton from "./loading/SliderLoading";

export default function MainSlider({ sliders = [], onSliderClick }) {
  const [direction] = useState(() => {
    const savedLang = localStorage.getItem("appLanguage") || "ar";
    return savedLang === "ar" ? "rtl" : "ltr";
  });

  const [loadedImages, setLoadedImages] = useState({});
  const sliderRef = useRef(null);

  const handleImageLoad = (index) => {
    setLoadedImages((prev) => ({ ...prev, [index]: true }));
  };

  if (!sliders.length) {
    return <SliderSkeleton />;
  }

  return (
    <div
      ref={sliderRef}
      onClick={onSliderClick}
      className="relative w-full px-2 py-[10px] lg:py-[25px] xl:px-8 xl:py-[40px]"
    >
      <Swiper
        dir={direction}
        modules={[Pagination]}
        className="main-slider"
        spaceBetween={20}
        loop
        pagination={{
          clickable: true,
          el: ".main-slider-pagination",
        }}
        breakpoints={{
          0: { slidesPerView: 1 },
          640: { slidesPerView: 1.2 },
          990: { slidesPerView: 1.3 },
        }}
      >
        {sliders.map((slide, i) => (
          <SwiperSlide key={slide.id || i}>
            <div className="relative w-full overflow-hidden rounded-2xl bg-white aspect-[12/5]">
              {!loadedImages[i] && (
                <div className="absolute inset-0 z-10 bg-gray-200" />
              )}

              <SecureImage
                src={slide.image}
                alt={slide.title || `Slide ${i + 1}`}
                className={`w-full h-full object-cover rounded-2xl transition-opacity duration-300 ${
                  loadedImages[i] ? "opacity-100" : "opacity-0"
                }`}
                width={1280}
                height={533}
                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 95vw, 1280px"
                responsiveWidths={[640, 768, 1024, 1280, 1536]}
                priority={i === 0}
                loading={i === 0 ? "eager" : "lazy"}
                quality={i === 0 ? 75 : 65}
                onLoad={() => handleImageLoad(i)}
                onError={() => handleImageLoad(i)}
                fallback="/images/placeholder.png"
              />
            </div>
          </SwiperSlide>
        ))}

        <div className="main-slider-pagination mt-4 flex items-center justify-center" />
      </Swiper>
    </div>
  );
}
