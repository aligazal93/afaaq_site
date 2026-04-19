import React, { useEffect, useState } from "react";
import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay, Navigation } from "swiper/modules";
import "swiper/css";
import "swiper/css/navigation";
// import OneBlog from "../../components/Features/OneBlog";
import { FaArrowLeft, FaArrowRight } from "react-icons/fa";

export default function BlogsIntro() {
  const [direction, setDirection] = useState("rtl");

  return (
    <div className="blogsSection">
      <div className="container">
        <div className="labelSection">
          <h3> {t("ourBlogs")} </h3>
          <p> {t("masterMarket")} </p>
        </div>

        <Swiper
          key={direction}
          dir={direction}
          className="blogsSlider"
          modules={[Autoplay, Navigation]}
          loop={true}
          autoplay={{ delay: 3000000, disableOnInteraction: false }}
          navigation={{
            nextEl: ".custom-next",
            prevEl: ".custom-prev",
          }}
          breakpoints={{
            0: { slidesPerView: 1, spaceBetween: 5 },
            320: { slidesPerView: 1, spaceBetween: 8 },
            576: { slidesPerView: 3, spaceBetween: 10 },
            768: { slidesPerView: 3, spaceBetween: 12 },
            992: { slidesPerView: 3, spaceBetween: 15 },
            1200: { slidesPerView: 3, spaceBetween: 20 },
          }}
        >
          <SwiperSlide>
            <OneBlog />
          </SwiperSlide>
          <SwiperSlide>
            <OneBlog />
          </SwiperSlide>
          <SwiperSlide>
            <OneBlog />
          </SwiperSlide>
          <SwiperSlide>
            <OneBlog />
          </SwiperSlide>
          <SwiperSlide>
            <OneBlog />
          </SwiperSlide>
        </Swiper>

        <div className="custom-nav">
          <button className="custom-prev">
            <FaArrowRight />
          </button>
          <button className="custom-next">
            <FaArrowLeft />
          </button>
        </div>
      </div>
    </div>
  );
}
