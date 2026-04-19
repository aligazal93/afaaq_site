import React, { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { useTranslation } from "react-i18next";
import { useDispatch, useSelector } from "react-redux";
import { getLanguageFiles } from "../../slices/AppLanguage";
import ShippingForm from "./ShippingForm";

export default function AdDetailsForm({
  detailsData,
  setDetailsData,
  onNext,
  product,
  setVideo,
  categoryStack = [],
}) {
  const { t } = useTranslation();
  const [errors, setErrors] = useState({});
  const dispatch = useDispatch();
  const [videoPreview, setVideoPreview] = useState(product?.video || null);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setDetailsData(name, value);
  };

  const { items: languageItems } = useSelector((state) => state.AppLanguage);
  const translate = languageItems?.file_name;

  useEffect(() => {
    dispatch(getLanguageFiles());
  }, [dispatch]);

  useEffect(() => {
    if (!product) return;
    setDetailsData("name", product.name || "");
    setDetailsData("price", product.price || "");
    setDetailsData("description", product.description || "");
    setDetailsData("contact", product.contact || "");
    // setDetailsData("video_link", product.video_link || "");
    setDetailsData("slug", product.slug || "");
    setDetailsData("accepts_wasata", product.accepts_wasata);
    setDetailsData("accepts_shipping", product.accepts_shipping ?? "");
    setDetailsData("shipment_type", product.shipment_type || "");
    setDetailsData(
      "short_address",
      product?.shipping_details?.short_address || ""
    );
    setDetailsData(
      "postal_code",
      product?.shipping_details?.postal_code || "00000"
    );
    setDetailsData("box_count", product?.shipping_details?.box_count || "");
    setDetailsData("weight", product?.shipping_details?.weight || "");
    setDetailsData("height", product?.shipping_details?.height || "");
    setDetailsData(
      "package_type",
      product?.shipping_details?.package_type || ""
    );
    setDetailsData(
      "shipment_description",
      product?.shipping_details?.shipment_description || ""
    );
    setDetailsData("add_pickup", product?.shipping_details?.add_pickup || "");
  }, [product]);

  const validateForm = () => {
    const newErrors = {};

    if (!detailsData.name?.trim() && !product?.name)
      newErrors.name = translate?.titleRequired;

    if (!detailsData.description?.trim() && !product?.description)
      newErrors.description = translate?.descriptionRequired;

    if (!detailsData.price && !product?.price)
      newErrors.price = translate?.priceRequired;

    if (!detailsData.contact && !product?.contact)
      newErrors.contact = translate?.phoneRequired;

    if (detailsData.accepts_wasata === 1) {
      if (detailsData.accepts_shipping === undefined) {
        newErrors.accepts_shipping = "حدد هل يقبل الشحن";
      }

      if (detailsData.accepts_shipping === 1) {
        if (!detailsData.shipment_type) {
          newErrors.shipment_type = "اختر نوع الشحن";
        }

        if (detailsData.shipment_type === "afaq") {
          if (!detailsData.short_address)
            newErrors.short_address = "العنوان الوطني مطلوب";

          if (!detailsData.postal_code)
            newErrors.postal_code = "الرمز البريدي مطلوب";

          if (!detailsData.box_count)
            newErrors.box_count = "عدد الصناديق مطلوب";

          if (!detailsData.weight) newErrors.weight = "الوزن مطلوب";

          if (!detailsData.length) newErrors.length = "الطول مطلوب";

          if (!detailsData.height) newErrors.height = "الارتفاع مطلوب";

          if (!detailsData.width) newErrors.width = "العرض مطلوب";

          if (!detailsData.package_type)
            newErrors.package_type = "نوع الشحن مطلوب";

          if (!detailsData.add_pickup)
            newErrors.pickup_type = "نوع الاستلام مطلوب";
        }
      }
    }

    setErrors(newErrors);

    if (Object.keys(newErrors).length > 0) {
      const firstError = Object.values(newErrors)[0];
      toast.error(firstError);
      return false;
    }

    return true;
  };

  const handleNext = (e) => {
    e.preventDefault();
    if (!validateForm()) return;
    onNext(detailsData);
  };

  return (
    <div className="w-full p-6 rounded-lg shadow-md">
      {categoryStack.length > 0 && (
        <div className="mb-4 text-sm text-gray-600">
          <span className="font-medium text-gray-800">
            {categoryStack
              .map((cat) => cat.translated_name || cat.name || cat)
              .join(" - ")}
          </span>
        </div>
      )}

      <form onSubmit={handleNext} className="space-y-1">
        <div>
          <label className="block text-custom14 font-[700] text-secondary mb-2">
            {translate?.title} <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            name="name"
            value={detailsData.name || product?.name || ""}
            onChange={handleChange}
            className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-3 text-custom14 outline-none"
          />
        </div>

        <div>
          <label className="block text-custom14 font-[700] text-secondary mb-2">
            {translate?.description} <span className="text-red-500">*</span>
          </label>
          <textarea
            name="description"
            value={detailsData.description || product?.description || ""}
            onChange={handleChange}
            className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-3 text-custom14 outline-none"
          />
        </div>

        <div>
          <label className="block text-custom14 font-[700] text-secondary mb-2">
            {translate?.price} <span className="text-red-500">*</span>
          </label>
          <input
            type="number"
            name="price"
            value={detailsData.price || product?.price || ""}
            onChange={handleChange}
            className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-3 text-custom14 outline-none"
          />
        </div>

        <div>
          <label className="block text-custom14 font-[700] text-secondary mb-2">
            {translate?.phoneNumber} <span className="text-red-500">*</span>
          </label>
          <input
            type="number"
            name="contact"
            value={detailsData.contact || product?.contact || ""}
            onChange={handleChange}
            placeholder={translate?.enterPhoneNumber}
            className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-3 text-custom14 outline-none"
          />
        </div>

        <ShippingForm
          detailsData={detailsData}
          setDetailsData={setDetailsData}
          errors={errors}
          product={product}
        />

        {/* <div>
          <label className="block text-custom14 font-[700] text-secondary mb-2">
            {translate?.videoLink}
          </label>
          <input
            type="text"
            name="video_link"
            value={detailsData.video_link || product?.video_link || ""}
            onChange={handleChange}
            className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-3 text-custom14 outline-none"
          />
        </div> */}

        <div className="relative">
          <label className="block text-custom14 font-[700] text-secondary mb-2">
            {translate?.videoLink}
          </label>

          <div className="border-2 border-dashed border-gray-300 rounded-lg mb-[20px] p-6 flex items-center justify-center cursor-pointer hover:border-primary transition-colors">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-12 w-12 text-gray-600 "
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M4 6h16M4 18h16M4 6v12"
              />
            </svg>

            <p className="text-primary font-[700] text-center">رفع الفيديو</p>

            <input
              type="file"
              accept="video/*"
              onChange={(e) => {
                const file = e.target.files[0];
                if (file) {
                  setVideo(file);
                  setVideoPreview(URL.createObjectURL(file));
                }
              }}
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
            />
          </div>

          {videoPreview && (
            <div className="mt-4 relative w-full  rounded-lg overflow-hidden shadow-lg">
              <video
                src={videoPreview}
                controls
                className="w-[250px] h-[200px] object-contain mb-[12px]"
              />
            </div>
          )}
        </div>

        {!product && (
          <div className="mb-[20px]">
            <label className="block text-custom14 font-[700] text-secondary mb-2">
              {translate?.slug}{" "}
              <span className="text-gray-600 text-sm">
                ( {translate?.allowedSlug} )
              </span>
            </label>
            <input
              type="text"
              name="slug"
              value={detailsData.slug}
              onChange={handleChange}
              className="mt-1 mb-6 block w-full border border-gray-300 rounded-md shadow-sm p-3 text-custom14 outline-none"
            />
          </div>
        )}

        <div className="flex justify-end mt-[20px]">
          <button
            type="submit"
            className="bg-primary text-white text-custom14 font-semibold py-2 px-10 rounded-lg  transition"
          >
            {translate?.next}
          </button>
        </div>
      </form>
    </div>
  );
}
