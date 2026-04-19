import React, { useEffect, useMemo, useState } from "react";
import Lightbox from "react-image-lightbox";
import "react-image-lightbox/style.css";
import noData from "../../assets/images/noData.png";
import { Swiper, SwiperSlide } from "swiper/react";
import { Navigation } from "swiper/modules";
import SecureImage from "../features/SecureImage";
import { FaVideo } from "react-icons/fa";

export default function ProductLightBox({ product }) {
  const [images, setImages] = useState([]);
  const [isOpen, setIsOpen] = useState(false);
  const [photoIndex, setPhotoIndex] = useState(0);
  const [mainMedia, setMainMedia] = useState(null);

  useEffect(() => {
    if (!product) {
      setImages([]);
      setMainMedia(null);
      setPhotoIndex(0);
      return;
    }

    let imgs = [];
    if (Array.isArray(product?.gallery_images)) {
      imgs = product.gallery_images
        .map((imgObj) => imgObj?.image)
        .filter(Boolean);
    }

    setImages(imgs);

    const mediaList = [
      ...(product?.video ? [{ type: "video", src: product.video }] : []),
      ...(product?.image ? [{ type: "image", src: product.image }] : []),
      ...imgs.map((img) => ({ type: "image", src: img })),
    ];

    // preload images
    mediaList.forEach((media) => {
      if (media.type === "image" && media.src) {
        const img = new Image();
        img.src = media.src;
      }
    });

    if (product.video) {
      setMainMedia({ type: "video", src: product.video });
    } else if (product.image) {
      setMainMedia({ type: "image", src: product.image });
    } else if (imgs.length > 0) {
      setMainMedia({ type: "image", src: imgs[0] });
    } else {
      setMainMedia(null);
    }

    setPhotoIndex(0);
  }, [product]);

  const allMedia = useMemo(() => {
    return [
      ...(product?.video ? [{ type: "video", src: product.video }] : []),
      ...(product?.image ? [{ type: "image", src: product.image }] : []),
      ...images.map((img) => ({ type: "image", src: img })),
    ];
  }, [product, images]);

  const handleThumbnailClick = (media, index) => {
    if (media.src === mainMedia?.src) return;

    setMainMedia(media);
    setPhotoIndex(index);
  };

  const handleMainImageClick = () => {
    if (mainMedia?.type === "image") {
      const currentIndex = allMedia.findIndex(
        (media) => media.src === mainMedia?.src
      );

      if (currentIndex >= 0) {
        setPhotoIndex(currentIndex);
      }

      setIsOpen(true);
    }
  };

  return (
    <div className="w-full">
      <div className="relative mb-4 w-full cursor-pointer overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
        {mainMedia ? (
          mainMedia.type === "image" ? (
            <div
              className="relative w-full bg-[#fafafa]"
              style={{ aspectRatio: "4 / 3", minHeight: "320px" }}
              onClick={handleMainImageClick}
            >
              <SecureImage
                key={mainMedia.src}
                src={mainMedia.src}
                alt={product?.name || "المنتج"}
                className="h-full w-full object-contain transition-opacity duration-200"
                width={1200}
                height={900}
                sizes="(max-width: 768px) 100vw, (max-width: 1280px) 70vw, 900px"
                quality={75}
                priority
                useSrcSet={true}
                responsiveWidths={[480, 640, 768, 900, 1200]}
                fallback={noData}
              />
            </div>
          ) : (
            <div
              className="relative w-full overflow-hidden rounded-2xl bg-black"
              style={{ aspectRatio: "4 / 3", minHeight: "320px" }}
            >
              <video
                key={mainMedia.src}
                src={mainMedia.src}
                controls
                className="h-full w-full object-contain"
              />
            </div>
          )
        ) : (
          <div
            className="flex w-full flex-col items-center justify-center rounded-2xl bg-gray-100"
            style={{ aspectRatio: "4 / 3", minHeight: "320px" }}
          >
            <SecureImage
              src={noData}
              alt="لا توجد وسائط"
              className="h-20 w-20 object-contain"
              width={80}
              height={80}
              fallback={noData}
            />
            <p className="mt-2 text-gray-500">لا توجد وسائط متاحة</p>
          </div>
        )}
      </div>

      {allMedia.length > 0 && (
        <Swiper
          spaceBetween={10}
          slidesPerView={2.4}
          navigation
          modules={[Navigation]}
          breakpoints={{
            480: { slidesPerView: 3 },
            640: { slidesPerView: 4 },
            1024: { slidesPerView: 5 },
          }}
        >
          {allMedia.map((media, index) => (
            <SwiperSlide key={`${media.type}-${media.src}-${index}`}>
              <div
                className={`mt-2 cursor-pointer overflow-hidden rounded-xl border bg-white transition-all duration-200 ${
                  mainMedia?.src === media.src
                    ? "border-primary ring-2 ring-primary/20"
                    : "border-gray-200"
                }`}
                onClick={() => handleThumbnailClick(media, index)}
              >
                {media.type === "image" ? (
                  <div
                    className="relative w-full bg-[#fafafa]"
                    style={{ aspectRatio: "1 / 1" }}
                  >
                    <SecureImage
                      src={media.src}
                      alt={`صورة ${index + 1}`}
                      className="h-full w-full object-cover"
                      width={220}
                      height={220}
                      sizes="(max-width: 640px) 33vw, (max-width: 1024px) 25vw, 180px"
                      quality={60}
                      loading="eager"
                      priority={false}
                      useSrcSet={true}
                      responsiveWidths={[160, 220, 320]}
                      fallback={noData}
                    />
                  </div>
                ) : (
                  <div
                    className="flex w-full items-center justify-center bg-black text-white"
                    style={{ aspectRatio: "1 / 1" }}
                  >
                    <FaVideo size={28} />
                  </div>
                )}
              </div>
            </SwiperSlide>
          ))}
        </Swiper>
      )}

      {isOpen && allMedia.length > 0 && (
        <Lightbox
          mainSrc={allMedia[photoIndex]?.src}
          nextSrc={allMedia[(photoIndex + 1) % allMedia.length]?.src}
          prevSrc={
            allMedia[(photoIndex + allMedia.length - 1) % allMedia.length]?.src
          }
          onCloseRequest={() => setIsOpen(false)}
          onMovePrevRequest={() =>
            setPhotoIndex((photoIndex + allMedia.length - 1) % allMedia.length)
          }
          onMoveNextRequest={() =>
            setPhotoIndex((photoIndex + 1) % allMedia.length)
          }
        />
      )}
    </div>
  );
}
