import React, { useMemo, useState } from "react";
import { FaHeart, FaRegHeart } from "react-icons/fa";
import { MdVerified } from "react-icons/md";
import { useSelector } from "react-redux";
import { Link } from "react-router-dom";
import Logo from "../../assets/images/noData.png";
import SAR from "../../assets/images/sar.png";
import SecureImage from "./SecureImage";

function ProductCard({
  pic,
  price,
  name,
  updateAt,
  city,
  state,
  slug,
  productId,
  onToggleFavorite,
  isFeatured,
}) {
  const [imgLoaded, setImgLoaded] = useState(false);

  const favorites = useSelector((state) => state.favorite.list);
  const { token } = useSelector((state) => state.auth);
  const { items } = useSelector((state) => state.AppLanguage);

  const translate = items?.file_name;

  const isFavorite = useMemo(() => {
    return favorites.some((item) => item.id === productId);
  }, [favorites, productId]);

  const relativeTime = useMemo(() => {
    if (!updateAt) return "";

    const now = new Date();
    const past = new Date(updateAt);
    const diffInMs = now - past;

    const minutes = Math.floor(diffInMs / (1000 * 60));
    const hours = Math.floor(minutes / 60);
    const days = Math.floor(hours / 24);

    if (minutes < 1) return "منذ لحظات";
    if (minutes < 60)
      return minutes === 1 ? "منذ دقيقة" : `منذ ${minutes} دقائق`;
    if (hours < 24) return hours === 1 ? "منذ ساعة" : `منذ ${hours} ساعات`;
    if (days < 7) return days === 1 ? "منذ يوم" : `منذ ${days} أيام`;

    return past.toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  }, [updateAt]);

  return (
    <div className="ProductCard relative flex flex-col overflow-hidden rounded-lg bg-white shadow-md">
      <div className="absolute left-1/2 top-[10px] z-20 flex w-[95%] -translate-x-1/2 items-center justify-between">
        {isFeatured && (
          <span className="mt-[5px] flex items-center gap-1 rounded bg-primary px-3 py-1 text-custom12 font-[700] text-white">
            <MdVerified /> {translate?.featured}
          </span>
        )}

        {token && (
          <button
            type="button"
            className="rounded-xl bg-[#f5f5f5] p-2 text-custom16 text-red-500 transition hover:text-red-600"
            onClick={onToggleFavorite}
            aria-label={isFavorite ? "إزالة من المفضلة" : "إضافة إلى المفضلة"}
          >
            {isFavorite ? <FaHeart /> : <FaRegHeart />}
          </button>
        )}
      </div>

      <Link
        to={`/product/${slug}`}
        className="group relative block w-full overflow-hidden"
      >
        <div className="relative aspect-[5/3] w-full overflow-hidden bg-white">
          {!imgLoaded && (
            <div className="absolute inset-0 animate-pulse bg-gray-100" />
          )}

          <SecureImage
            src={pic || Logo}
            alt={name || "Product Image"}
            className={`h-full w-full object-contain transition duration-500 group-hover:scale-105 ${
              imgLoaded ? "opacity-100" : "opacity-0"
            }`}
            width={220}
            height={180}
            sizes="(max-width: 640px) 45vw, (max-width: 1024px) 30vw, (max-width: 1280px) 22vw, 220px"
            loading="lazy"
            priority={false}
            quality={50}
            useSrcSet={true}
            responsiveWidths={[160, 220, 280, 320]}
            onLoad={() => setImgLoaded(true)}
            fallback={Logo}
          />
        </div>
      </Link>

      <div className="relative flex flex-col gap-2 p-4">
        <div className="flex items-center justify-between">
          <span className="flex items-center gap-2 text-custom18 font-[700] text-gray-800">
            {price}
            <img
              src={SAR}
              alt="SAR"
              className="h-4 w-4 object-contain"
              loading="lazy"
            />
          </span>

          <p className="mt-1 text-xs text-gray-600">{relativeTime}</p>
        </div>

        <Link
          to={`/product/${slug}`}
          className="line-clamp-2 text-custom14 font-[700] leading-[30px] text-secondary transition hover:text-primary"
        >
          {name}
        </Link>

        <span className="text-xs text-gray-600">
          {[city, state].filter(Boolean).join(" - ")}
        </span>
      </div>
    </div>
  );
}

export default React.memo(ProductCard);
