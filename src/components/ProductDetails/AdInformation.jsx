import React, { useState } from "react";
import {
  FaRegCalendarAlt,
  FaRegHeart,
  FaHeart,
  FaFacebook,
  FaTwitter,
  FaInstagram,
} from "react-icons/fa";
import { IoMdShare } from "react-icons/io";
import { useTranslation } from "react-i18next";
import { useDispatch, useSelector } from "react-redux";
import { toggleFavorite } from "../../slices/Favorite";
import Sar from "../../assets/images/sar.png";
import toast from "react-hot-toast";

export default function AdInformation({ product }) {
  if (!product) return null;

  const { t } = useTranslation();
  const dateOnly = product.created_at ? product.created_at.slice(0, 10) : "";
  const dispatch = useDispatch();
  const { token } = useSelector((state) => state.auth);
  const { items } = useSelector((state) => state.AppLanguage);
  const translate = items?.file_name;

  function getRelativeTime(date) {
    const now = new Date();
    const past = new Date(date);
    const diffInMs = now - past;

    const minutes = Math.floor(diffInMs / (1000 * 60));
    const hours = Math.floor(minutes / 60);
    const days = Math.floor(hours / 24);

    if (minutes < 60) {
      return minutes <= 1 ? "منذ دقيقة" : `منذ ${minutes} دقيقة`;
    }
    if (hours < 24) {
      return hours === 1 ? "منذ ساعة" : `منذ ${hours} ساعات`;
    }
    if (days < 7) {
      return days === 1 ? "منذ يوم" : `منذ ${days} أيام`;
    }

    return past.toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  }

  const [showShare, setShowShare] = useState(false);

  const shareUrl = `${window.location.origin}/product/${product?.slug}`;
  const text = encodeURIComponent(product?.title || "Check this out!");

  const copyToClipboard = () => {
    navigator.clipboard.writeText(shareUrl).then(() => {
      toast.success("تم النسخ بنجاح");
    });
  };

  const socialLinks = [
    {
      name: "Facebook",
      url: `https://www.facebook.com/sharer/sharer.php?u=${shareUrl}`,
      icon: <FaFacebook className="text-[#1877f2] text-lg" />,
    },
    {
      name: "Twitter",
      url: `https://twitter.com/intent/tweet?url=${shareUrl}&text=${text}`,
      icon: <FaTwitter className="text-[#1da1f2] text-lg" />,
    },
    {
      name: "Instagram",
      url: `https://www.instagram.com/`,
      icon: <FaInstagram className="text-[#e4405f] text-lg" />,
    },
  ];

  return (
    <div className="w-full bg-white p-4 rounded-lg shadow border border-gray-100">
      {/* Product Title + Favorite */}
      <div className="flex justify-between items-start">
        <h3 className="text-custom16 font-bold text-secondary">
          {product.name}
        </h3>

        {token && (
          <button
            onClick={() => dispatch(toggleFavorite(product))}
            className="text-custom18 hover:scale-110 transition"
          >
            {product.is_liked ? (
              <FaHeart className="text-red-600" />
            ) : (
              <FaRegHeart className="text-gray-500" />
            )}
          </button>
        )}
      </div>

      <div className="relative mt-3">
        <h4 className="text-2xl font-semibold text-blue-700 flex items-center justify-between ">
          <div className="flex items-center gap-2 text-primary">
            {product.price ?? "0"}
            <SecureImage src={Sar} alt="" className="w-6 h-6" />
          </div>
          <button
            onClick={() => setShowShare(!showShare)}
            className=" text-gray-600 hover:text-blue-600 transition text-xl"
          >
            <IoMdShare />
          </button>

          {/* Share Button */}
        </h4>

        {/* Share Menu */}
        {showShare && (
          <div className="absolute bg-white shadow-lg border border-gray-200 rounded-lg p-3 mt-2 w-48 z-50 left-0">
            {socialLinks.map((link, i) => (
              <a
                key={i}
                href={link.url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between py-2 hover:bg-gray-100 rounded-md px-2 text-gray-700 text-sm"
              >
                {link.name} {link.icon}
              </a>
            ))}

            <button
              onClick={copyToClipboard}
              className="w-full mt-2 py-2 bg-blue-600 text-white rounded-md text-sm hover:bg-blue-700 transition"
            >
              📋 Copy Link
            </button>
          </div>
        )}
      </div>

      <div className="mt-4 text-gray-600 flex items-center gap-2">
        <FaRegCalendarAlt className="" />
        <h5 className="text-secondary text-custom12 font-[500]">
          {translate?.postedOn} :{" "}
          <span className="font-[500]">
            {getRelativeTime(product.created_at)}
          </span>
        </h5>
      </div>
    </div>
  );
}
