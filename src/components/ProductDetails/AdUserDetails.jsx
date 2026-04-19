import React, { useState } from "react";
import { IoShieldCheckmarkSharp } from "react-icons/io5";
import Afaaq from "../../assets/images/afaq-q.png";
import { RiMessage2Line } from "react-icons/ri";
import { LuPhoneCall } from "react-icons/lu";
import { useTranslation } from "react-i18next";
import { Link, useNavigate } from "react-router-dom";
import axiosApp from "../../utils/AxiosConfig";
import { useSelector } from "react-redux";
import toast from "react-hot-toast";
import { FaArrowLeft } from "react-icons/fa";
import { h2 } from "framer-motion/client";

export default function AdUserDetails({ product }) {
  const [showNumber, setShowNumber] = useState(true);
  const navigate = useNavigate();
  if (!product) return null;

  const toggleNumber = () => setShowNumber((prev) => !prev);

  const { items } = useSelector((state) => state.AppLanguage);
  const translate = items?.file_name;

  const { token } = useSelector((state) => state.auth);
  const [loading, setLoading] = useState(false);

  const { t } = useTranslation();

  const sendOffer = async () => {
    setLoading(true);

    try {
      const response = await axiosApp.post(
        "item-offer",
        { item_id: product.id },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      if (!response.data.error) {
        const offerData = response.data.data;
        navigate("/profile", {
          state: {
            activeTab: "conversation",
            offerId: offerData.id,
            productId: offerData.item_id,
          },
        });
      } else {
        toast.error(response.data.message);
      }
    } catch (error) {
      console.error(error);
      toast.error("فشل إرسال العرض ❌");
    } finally {
      setLoading(false);
    }
  };

  if (!token) return null;

  return (
    <div className="w-full bg-white p-4 rounded-xl shadow border border-gray-100 mt-4">
      {/* User Verification + Member Since */}
      <div className="flex justify-between items-center mb-3">
        {product.user.is_verified === 1 && (
          <div className="flex items-center gap-1 text-green-600 bg-green-100 px-3 py-1 rounded-full text-sm">
            <IoShieldCheckmarkSharp className="text-lg" />
            <span>{translate?.verified}</span>
          </div>
        )}

        <div className="text-gray-600 text-sm">
          {translate?.memberSince} :{" "}
          {product.created_at ? product.created_at.slice(0, 4) : ""}
        </div>
      </div>

      <hr className="my-3" />

      {/* User Profile */}
      <div className="flex items-center gap-4">
        <div className="w-12 h-12 rounded-full overflow-hidden border p-1">
          {product.user?.profile ? (
            <SecureImage
              src={product.user.profile}
              alt=""
              className="w-full h-full object-cover rounded-full"
            />
          ) : (
            <SecureImage
              src={Afaaq}
              alt=""
              className="w-full h-full object-cover rounded-full"
            />
          )}
        </div>

        <div className="flex-1 flex justify-between items-center">
          <div>
            <Link
              to={`/seller-info/${product.user.id}`}
              className="text-custom14 font-semibold text-gray-800 "
            >
              {product.user.name}
            </Link>

            <h5 className="text-sm text-gray-500">{product.user.email}</h5>
            <p className="text-xs text-gray-600">{product.email}</p>
          </div>

          <Link
            to={`/seller-info/${product.user.id}`}
            className="text-blue-600 text-xl hover:scale-110 transition"
          >
            {items.code === "ar" ? (
              <FaArrowLeft color="#5A60A8" className="text-custom14" />
            ) : (
              <FaArrowLeft
                color="#5A60A8"
                className="text-custom14 transform rotate-180"
              />
            )}
          </Link>
        </div>
      </div>

      <hr className="my-3" />

      {/* Actions */}
      <div className="flex items-center  gap-3">
        {/* Chat Button */}
        <button
          onClick={sendOffer}
          disabled={loading}
          className="w-full bg-primary text-custom12 text-white py-3 rounded-lg text-base flex items-center justify-center gap-2 hover:bg-secondary-100 transition disabled:opacity-60"
        >
          {loading ? (
            translate?.loading
          ) : (
            <>
              <button
                className="flex items-center gap-2 text-custom14"
                aria-label={translate?.startChat || "Start chat"}
              >
                {translate?.startChat || "Start chat"}
                <RiMessage2Line className="text-custom14" />
              </button>
            </>
          )}
        </button>

        {/* Show Number Button */}
        <button
          onClick={toggleNumber}
          className="w-full border border-blue-600 text-blue-600 py-3 rounded-lg flex items-center justify-center gap-2 hover:bg-blue-50 transition"
        >
          {showNumber ? (
            <>
              <button className="flex items-center gap-2 text-custom14">
                {translate?.call} <LuPhoneCall className="text-custom14" />
              </button>
            </>
          ) : (
            <button className="text-custom12 text-secondary m-0">
              {product?.mobile ?? translate?.missingPhoneNumber}
            </button>
          )}
        </button>
      </div>
    </div>
  );
}
