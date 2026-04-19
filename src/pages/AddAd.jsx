import React, { useEffect, useRef, useState } from "react";
import MainMenu from "../components/MainMenu";
import AdDetailsForm from "./Add-Ad/AdDetailsForm";
import AdCategories from "./Add-Ad/AdCategories";
import AdPics from "./Add-Ad/AdPics";
import SubCategories from "./Add-Ad/SubCategories";
import ChooseLocation from "./Add-Ad/ChooseLocation";
import ExtraDetails from "./Add-Ad/ExtraDetails";
import { useTranslation } from "react-i18next";
import { useDispatch, useSelector } from "react-redux";
import { getLanguageFiles } from "../slices/AppLanguage";
import { useNavigate, useLocation } from "react-router-dom";
import axiosApp from "../utils/AxiosConfig";
import toast from "react-hot-toast";

export default function AddAd() {
  const { state } = useLocation();
  const product = state?.product;
  const dispatch = useDispatch();
  const token = useSelector((state) => state.auth.token);
  const navigate = useNavigate();
  const { items } = useSelector((state) => state.AppLanguage);
  const translate = items?.file_name;
  const { t } = useTranslation();
  const [step, setStep] = useState(product ? 4 : 1);
  const [categoryStack, setCategoryStack] = useState([]);
  const [currentSubCategories, setCurrentSubCategories] = useState([]);
  const [videoFile, setVideoFile] = useState(null);
  const [videoPreview, setVideoPreview] = useState(null);

  const [formData, setFormData] = useState({
    category: "",
    category_id: "",
    details: {
      name: "",
      price: "",
      description: "",
      contact: "",
      slug: "",
    },
    pics: {
      mainImage: null,
      gallery: [],
    },
    video: null,
  });

  useEffect(() => {
    if (product) {
      setFormData((prev) => ({
        ...prev,
        category: product.category_name || "",
        category_id: product.category_id || "",
        details: {
          name: product.name || "",
          price: product.price || "",
          description: product.description || "",
          contact: product.contact || "",
          slug: product.slug || "",
          accepts_wasata: product.accepts_wasata ?? 0,
          accepts_shipping: product.accepts_shipping ?? 0,
          shipment_type: product.shipment_type || "",
          short_address: product.shipping_details.short_address || "",
          postal_code: product.shipping_details.postal_code || "00000",
          box_count: product.shipping_details.box_count || "",
          weight: product.shipping_details.weight || "",
          length: product.shipping_details.length || "",
          width: product.shipping_details.width || "",
          height: product.shipping_details.height || "",
          package_type: product.shipping_details.package_type || "",
          add_pickup: product.shipping_details.add_pickup || "",
          shipment_description:
            product.shipping_details.shipment_description || "",
          show_only_to_premium: product.show_only_to_premium || 0,
        },
        pics: {
          mainImage: product.mainImage
            ? { id: product.mainImage.id, url: product.mainImage.url }
            : null,
          gallery:
            product.gallery?.map((img) => ({ id: img.id, url: img.url })) || [],
        },
        video: prev.video || null,
      }));

      setLocationData({
        lat: product.latitude || null,
        lng: product.longitude || null,
        address: product.address || "",
        city: product.city || "",
        region_name: product.region_name || "",
      });

      if (product.custom_fields) {
        goToExtraDetails(product.category_id);
      }

      if (product.subcategories) {
        setCurrentSubCategories(product.subcategories);
      }
    }
  }, [product]);

  const [deletedGalleryIds, setDeletedGalleryIds] = useState([]);

  const [customFields, setCustomFields] = useState([]);
  const [extraDetails, setExtraDetails] = useState({});
  const [locationData, setLocationData] = useState({
    lat: null,
    lng: null,
    address: "",
    city: "",
    region_name: "",
  });
  const [loading, setLoading] = useState(false);

  const adPicsRef = useRef(null);
  const extraDetailsRef = useRef(null);

  useEffect(() => {
    dispatch(getLanguageFiles());
  }, [dispatch]);

  const updateFormData = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };
  const country = locationData.address.split(",").pop().trim();

  const handleSubmit = async () => {
    setLoading(true);
    try {
      const formPayload = new FormData();
      formPayload.append("category_id", formData.category_id || "");
      formPayload.append("name", formData.details.name || "");
      formPayload.append("price", formData.details.price || "");
      formPayload.append("description", formData.details.description || "");
      formPayload.append("contact", formData.details.contact || "");
      formPayload.append("slug", formData.details.slug || "");
      formPayload.append("latitude", locationData.lat || "");
      formPayload.append("longitude", locationData.lng || "");
      formPayload.append("address", locationData.address || "");
      formPayload.append("city", locationData.city || "");
      formPayload.append("country", country || "");
      formPayload.append(
        "region_name",
        formData.details.region_name || locationData.region_name || ""
      );

      formPayload.append(
        "accepts_wasata",
        formData.details.accepts_wasata ?? 0
      );
      formPayload.append(
        "accepts_shipping",
        formData.details.accepts_wasata === 1
          ? formData.details.accepts_shipping ?? 0
          : 0
      );

      if (
        formData.details.accepts_wasata === 1 &&
        formData.details.accepts_shipping === 1
      ) {
        const shipping = formData.details;
        formPayload.append("shipment_type", shipping.shipment_type || "");
        formPayload.append("short_address", shipping.short_address || "");
        formPayload.append("postal_code", shipping.postal_code || "00000");
        formPayload.append("box_count", shipping.box_count || "");
        formPayload.append("weight", shipping.weight || "");
        formPayload.append("length", shipping.length || "");
        formPayload.append("width", shipping.width || "");
        formPayload.append("height", shipping.height || "");
        formPayload.append("package_type", shipping.package_type || "");
        formPayload.append("add_pickup", shipping.add_pickup || "");
        formPayload.append(
          "shipment_description",
          shipping.shipment_description || ""
        );
      }

      formPayload.append(
        "show_only_to_premium",
        formData.details.show_only_to_premium || 0
      );

      // حقول إضافية
      Object.entries(extraDetails).forEach(([fieldId, value]) => {
        if (value !== "" && value !== null && value !== undefined) {
          if (Array.isArray(value)) {
            formPayload.append(
              `custom_fields[${fieldId}]`,
              JSON.stringify(value)
            );
          } else {
            formPayload.append(`custom_fields[${fieldId}]`, value);
          }
        }
      });

      // الصور
      if (formData.pics.mainImage?.file) {
        formPayload.append("image", formData.pics.mainImage.file);
      } else if (formData.pics.mainImage?.id) {
        formPayload.append("existing_image_id", formData.pics.mainImage.id);
      }

      if (formData.pics.gallery?.length > 0) {
        formData.pics.gallery.forEach((img) => {
          if (img.file) formPayload.append("gallery_images[]", img.file);
          else if (img.id && !deletedGalleryIds.includes(img.id))
            formPayload.append("existing_gallery_ids[]", img.id);
        });
      }

      if (deletedGalleryIds.length > 0) {
        formPayload.append("delete_item_image_id", deletedGalleryIds.join(","));
      }

      // الفيديو
      if (formData.video) formPayload.append("video", formData.video);

      // تعديل أو إضافة
      const endpoint = product?.id ? "update-item" : "add-item";
      if (product?.id) formPayload.append("id", product.id);

      const response = await axiosApp.post(endpoint, formPayload, {
        headers: {
          "Content-Type": "multipart/form-data",
          Authorization: `Bearer ${token}`,
          "API-TOKEN": token,
        },
      });

      if (!response.data.error) {
        toast.success(translate?.adPostedSuccess);
        navigate(`/product/${response.data.data[0].slug}`);
      } else {
        toast.error(response.data.message || "حدث خطأ");
      }
    } catch (error) {
      toast.error("حدث خطأ أثناء الإرسال");
    } finally {
      setLoading(false);
    }
  };

  const goToExtraDetails = async (categoryId) => {
    try {
      setLoading(true);

      const res = await axiosApp.get("get-customfields", {
        params: { category_ids: categoryId },
      });

      const fieldsWithValues = (res?.data?.data || []).map((field) => {
        const existingValue =
          product?.custom_fields?.[field.id] ??
          (field.type === "checkbox" ? [] : "");
        return { ...field, existing_value: existingValue };
      });

      setCustomFields(fieldsWithValues);

      if (fieldsWithValues.length > 0) {
        setStep(3);
      } else {
        setStep(4);
      }
    } catch (error) {
      setStep(4);
    } finally {
      setLoading(false);
    }
  };
  const handleRemoveGalleryImage = (img) => {
    if (img.id) {
      setDeletedGalleryIds((prev) => [...prev, img.id]);
    }

    setFormData((prev) => ({
      ...prev,
      pics: {
        ...prev.pics,
        gallery: prev.pics.gallery.filter((g) => g.id !== img.id),
      },
    }));
  };

  useEffect(() => {
    if (customFields.length > 0) {
      setStep(3);
    } else if (step === 2) {
      setStep(4);
    }
  }, [customFields]);

  useEffect(() => {}, [locationData]);

  return (
    <>
      <MainMenu />

      <div className="container py-6">
        <div className="grid grid-cols-12 gap-2">
          <div className="col-span-12">
            <h3 className="text-custom18 font-[500] text-secondary py-6">
              {translate?.adListing}
            </h3>
          </div>

          <div className="col-span-12">
            <ul className="grid-cols-2 grid md:grid-cols-4 xl:grid-cols-8 gap-2 mb-[20px]">
              {!product && (
                <>
                  <li
                    className={
                      step === 1
                        ? "bg-primary py-2 px-4 text-center font-[700] text-custom14 text-white rounded-sm"
                        : "bg-transparent text-center py-2 px-4 font-[700] text-custom14"
                    }
                    onClick={() => setStep(1)}
                  >
                    {translate?.allCategories}
                  </li>

                  <li
                    className={
                      step === 2
                        ? "bg-primary py-2 px-4 font-[700] text-center text-custom12 text-white rounded-sm"
                        : "bg-transparent py-2 px-4 text-center text-custom14"
                    }
                    onClick={() => formData.category_id && setStep(2)}
                  >
                    {translate?.category || "تفاصيل إضافية"}
                  </li>

                  <li
                    className={
                      step === 3
                        ? "bg-primary py-2 px-4 font-[700] text-center text-custom12 text-white rounded-sm"
                        : "bg-transparent py-2 px-4 text-center text-custom14"
                    }
                    onClick={() => step >= 3 && setStep(3)}
                  >
                    {translate?.extraDetails || "تفاصيل إضافية"}
                  </li>
                </>
              )}

              <li
                className={
                  step === 4
                    ? "bg-primary py-2 px-4 font-[700] text-center text-custom12 text-white rounded-sm"
                    : "bg-transparent py-2 px-4 text-center text-custom14"
                }
                onClick={() => step >= 4 && setStep(4)}
              >
                {translate?.details || "التفاصيل"}
              </li>

              <li
                className={
                  step === 5
                    ? "bg-primary py-2 px-4 text-center font-[700] text-custom12 text-white rounded-sm"
                    : "bg-transparent py-2 px-4 text-center text-custom14"
                }
                onClick={() => step >= 5 && setStep(5)}
              >
                {translate?.images || "الصور"}
              </li>

              <li
                className={
                  step === 6
                    ? "bg-primary py-2 px-4 text-center font-[700] text-custom12 text-white rounded-sm"
                    : "bg-transparent py-2 px-4 text-center text-custom14"
                }
                onClick={() => step >= 6 && setStep(6)}
              >
                {translate?.location || "الموقع"}
              </li>
            </ul>
          </div>

          <div className="col-span-12 p-2 rounded-lg">
            <div className="w-full">
              {step === 1 && (
                <AdCategories
                  product={product}
                  onSelectCategory={(category) => {
                    updateFormData("category", category.name);
                    updateFormData("category_id", category.id);
                    setCategoryStack([category]);
                    if (category.subcategories?.length > 0) {
                      setCurrentSubCategories(category.subcategories);
                      setStep(2);
                    } else {
                      goToExtraDetails(category.id);
                    }
                  }}
                />
              )}

              {step === 2 && (
                <SubCategories
                  data={currentSubCategories}
                  onSelectSubCategory={(sub) => {
                    updateFormData("category_id", sub.id);
                    setCategoryStack((prev) => [...prev, sub]);

                    if (sub.subcategories?.length > 0) {
                      setCurrentSubCategories(sub.subcategories);
                    } else {
                      const parentWithCustomFields =
                        categoryStack[categoryStack.length - 1];
                      goToExtraDetails(parentWithCustomFields.id);
                    }
                  }}
                />
              )}

              {step === 3 && customFields.length > 0 && (
                <ExtraDetails
                  ref={extraDetailsRef}
                  categoryId={formData.category_id}
                  customFields={customFields}
                  onNext={(fieldsData) => {
                    setExtraDetails(fieldsData);
                    setStep(4);
                  }}
                />
              )}

              {step === 4 && (
                <AdDetailsForm
                  detailsData={formData.details}
                  setDetailsData={(field, value) =>
                    setFormData((prev) => ({
                      ...prev,
                      details: { ...prev.details, [field]: value },
                    }))
                  }
                  setVideo={(file) =>
                    setFormData((prev) => ({
                      ...prev,
                      video: file,
                    }))
                  }
                  product={product}
                  onNext={(details) => {
                    setFormData((prev) => ({ ...prev, details }));
                    setStep(5);
                  }}
                  categoryStack={categoryStack}
                />
              )}

              {step === 5 && (
                <AdPics
                  ref={adPicsRef}
                  product={product}
                  savedPics={formData.pics}
                  onDeleteGalleryImage={(id) => {
                    setDeletedGalleryIds((prev) => [...prev, id]);
                  }}
                  onNext={(pics) => {
                    setFormData((prev) => ({ ...prev, pics }));
                    setStep(6);
                  }}
                />
              )}

              {step === 6 && (
                <ChooseLocation
                  product={product}
                  onLocationChange={setLocationData}
                />
              )}
            </div>

            {step !== 1 && (
              <div className="flex justify-between mt-6">
                {step > 1 && !(product && step === 4) && (
                  <button
                    className="w-[150px] bg-[#CCC] text-secondary px-5 py-2 rounded"
                    onClick={() => setStep(step - 1)}
                  >
                    {translate?.back || "رجوع"}
                  </button>
                )}

                <div>
                  {step === 3 && (
                    <button
                      onClick={() => extraDetailsRef.current?.submitFields()}
                      className="bg-primary w-[150px] text-white px-6 py-2 rounded"
                    >
                      {translate?.next || "التالي"}
                    </button>
                  )}

                  {step === 6 && (
                    <button
                      onClick={handleSubmit}
                      disabled={loading}
                      className={`bg-primary text-white px-6 py-2 rounded flex items-center justify-center gap-2 ${
                        loading ? "opacity-70 cursor-not-allowed" : ""
                      }`}
                    >
                      {loading ? (
                        <>
                          <svg
                            className="animate-spin h-5 w-5 text-white"
                            xmlns="http://www.w3.org/2000/svg"
                            fill="none"
                            viewBox="0 0 24 24"
                          >
                            <circle
                              className="opacity-25"
                              cx="12"
                              cy="12"
                              r="10"
                              stroke="currentColor"
                              strokeWidth="4"
                            ></circle>
                            <path
                              className="opacity-75"
                              fill="currentColor"
                              d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"
                            ></path>
                          </svg>
                          {translate?.posting || "جاري النشر..."}
                        </>
                      ) : (
                        translate?.postNow || "نشر الإعلان"
                      )}
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
