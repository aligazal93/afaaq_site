import React, { useEffect, useState } from "react";
import Afaaq from "../../assets/images/afaq-q.png";
import { useTranslation } from "react-i18next";
import { FaStar } from "react-icons/fa6";
import axiosApp from "../../utils/AxiosConfig";
import { useDispatch, useSelector } from "react-redux";
import toast from "react-hot-toast";
import LoadingCard from "../LoadingCard";
import { getLanguageFiles } from "../../slices/AppLanguage";
import { Link } from "react-router-dom";
import SecureImage from "../features/SecureImage";

export default function Details({ product }) {
  const { token, user } = useSelector((state) => state.auth);
  const [loading, setLoading] = useState(false);
  const { items } = useSelector((state) => state.AppLanguage);
  const dispatch = useDispatch();
  const translate = items?.file_name;
  const { t } = useTranslation();

  const productId = product?.id;

  useEffect(() => {
    dispatch(getLanguageFiles());
  }, [dispatch]);

  const makeAdDestrict = async () => {
    if (!productId) return;
    setLoading(true);
    try {
      const response = await axiosApp.post(
        "make-item-featured",
        { item_id: productId },
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "multipart/form-data",
          },
        }
      );

      if (response.data.error === false) {
        toast.success(response.data.message);
      } else {
        toast.error(response.data.message);
      }
    } catch (error) {
      console.error("Error:", error);
      toast.error("حدث خطأ ما");
    } finally {
      setLoading(false);
    }
  };

  if (!product) {
    return <LoadingCard />;
  }

  return (
    <div className="w-full space-y-6">
      <div className="bg-white rounded-lg p-4 shadow-md">
        <h1 className="text-primary font-[700] text-custom18">
          {items?.code === "ar" ? product?.translated_name : product?.name}
        </h1>
        <h2 className="text-gray-800 text-custom16 font-[700] my-3">
          {translate?.details}
        </h2>
        <p className="text-secondary text-custom16 mt-2 whitespace-pre-wrap">
          {product?.description}
        </p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {product?.custom_fields?.map((field) => {
          const value = field.custom_field_value?.value || "-";

          return (
            <div
              key={field.id}
              className="flex items-center gap-3 bg-white p-4 rounded shadow"
            >
              {field.image && (
                <img
                  src={field.image}
                  alt={field.name}
                  className="w-10 h-10 object-contain"
                />
              )}

              <div>
                <h4 className="text-custom14 font-[500] text-secondary">
                  {items.code === "ar" ? field.translated_name : field.name}
                </h4>
                <p className="text-custom16 text-gray-700">{value}</p>
              </div>
            </div>
          );
        })}
      </div>
      {product?.user?.id === user?.id && (
        <div className="bg-white rounded-lg p-4 shadow-md flex items-center gap-3">
          <FaStar className="text-yellow-400 text-xl" />

          <button
            onClick={makeAdDestrict}
            disabled={loading}
            className="text-secondary text-custom14 px-2 py-1 mt-1 rounded-lg hover:bg-primary-dark transition"
          >
            {loading ? <LoadingCard /> : translate?.featureAdPrompt}
          </button>
        </div>
      )}
      <Link
        to="/wasata/wasata-Ad"
        state={{
          from: window.location.href,
          productId: productId,
          adData: product,
        }}
        className="block"
      >
        {(product.accepts_wasata === 1 || product.accepts_wasata === "1") && (
          <div className="flex items-center gap-4 bg-white rounded-lg p-4 shadow-md hover:shadow-lg transition cursor-pointer">
            <SecureImage
              src={Afaaq}
              alt=""
              priority={true}
              className="w-10 h-10 object-contain"
            />
            <h2 className="text-secondary font-[500] text-custom14">
              {translate?.taamidSubtitle}
            </h2>
          </div>
        )}
      </Link>
    </div>
  );
}
