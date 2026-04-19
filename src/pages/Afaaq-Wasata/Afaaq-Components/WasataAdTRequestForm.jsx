import React, { useEffect, useRef, useState } from "react";
import { FiTrash2 } from "react-icons/fi";
import toast, { Toaster } from "react-hot-toast";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import axiosApp from "../../../utils/AxiosConfig";
import { getLanguageFiles } from "../../../slices/AppLanguage";
import { useTranslation } from "react-i18next";
import LoadingCard from "../../../components/LoadingCard";
import TermsModal from "./TermsModal";
import Gallery from "../../../assets/images/gallery.png";
import Select from "react-select";
import ShippingFormAd from "./ShippingFormAd";
import { useLocation } from "react-router-dom";
import TermsAdModal from "./TermsAdModal";
export default function WasataAdRequestForm() {
  const { state } = useLocation();
  const dispatch = useDispatch();
  const { items } = useSelector((state) => state.AppLanguage);
  const translate = items?.file_name;
  const { t } = useTranslation();
  const adData = state?.adData;
  const shippingData = state?.shippingData;
  const fromUrl = state?.from;
  const token = useSelector((state) => state.auth.token);
  const user = useSelector((state) => state.auth.user);
  const navigate = useNavigate();

  const [tamidData, setTamidData] = useState({
    bank_holder_name: "",
    item_id: adData?.id || "",
    image: "",
    amount: adData?.price || "",
    commission: "",
    vat: "",
    total: "",
    payment_method: "",
    request_shipping: shippingData?.accepts_shipping || 0,
    shipment_type: shippingData?.shipment_type || 0,
  });

  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [activeModal, setActiveModal] = useState(null);
  const [mainImage, setMainImage] = useState(null);
  const [loading, setLoading] = useState(false);
  const [commissionData, setCommissionData] = useState(null);

  useEffect(() => {
    dispatch(getLanguageFiles());
  }, [dispatch]);

  useEffect(() => {
    if (fromUrl) {
      setTamidData((prev) => ({ ...prev, item_url: fromUrl }));
    }
  }, [fromUrl]);

  useEffect(() => {
    const fetchCommissions = async () => {
      try {
        const res = await axiosApp.get("order/commissions", {
          headers: {
            Authorization: `Bearer ${token}`,
            "API-TOKEN": token,
          },
        });

        setCommissionData(res.data.data);
      } catch (error) {
        console.error("Error fetching commissions:", error);
      }
    };

    fetchCommissions();
  }, [token]);

  useEffect(() => {
    if (!commissionData || !tamidData.amount) return;

    const amount = parseFloat(tamidData.amount) || 0;
    if (amount <= 0) return;

    let commission = 0;

    for (const rule of commissionData.item_commission_rules) {
      const min = parseFloat(rule.min);
      const max = rule.max ? parseFloat(rule.max) : Infinity;

      if (amount >= min && amount <= max) {
        commission =
          rule.type === "fixed"
            ? parseFloat(rule.value)
            : (amount * parseFloat(rule.value)) / 100;
        break;
      }
    }

    commission = Math.ceil(commission);

    const vat = (commission * parseFloat(commissionData.vat_value || 0)) / 100;

    const total = amount + commission + vat;

    setTamidData((prev) => ({
      ...prev,
      commission: commission.toFixed(0),
      vat: vat.toFixed(2),
      total: total.toFixed(2),
    }));
  }, [tamidData.amount, commissionData]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setTamidData((prev) => ({ ...prev, [name]: value }));
  };

  const validate = () => {
    if (
      !tamidData.receiver_postal_code ||
      tamidData.receiver_postal_code.trim() === ""
    ) {
      tamidData.receiver_postal_code = "00000";
    }

    const requiredFields = [
      { key: "item_id", label: translate?.enter_afaq_ad_id || "رقم الإعلان" },
      { key: "amount", label: translate?.amount_label || "المبلغ" },
    ];

    if (
      tamidData.payment_method === "bank_transfer" &&
      !tamidData.bank_holder_name
    ) {
      toast.error(translate?.accountHolder);
      return false;
    }

    if (
      tamidData.request_shipping === "1" ||
      tamidData.request_shipping === 1
    ) {
      requiredFields.push(
        {
          key: "receiver_short_address",
          label: translate?.short_address || "العنوان المختصر",
        },
        {
          key: "receiver_postal_code",
          label: translate?.postal_code || "الرمز البريدي",
        }
      );
    }

    for (let field of requiredFields) {
      const value = tamidData[field.key];

      if (!value || value.toString().trim() === "") {
        toast.error(`${field.label} مطلوب`);
        return false;
      }

      if (field.key === "amount" && parseFloat(value) <= 0) {
        toast.error(`${translate?.amount_label} يجب أن يكون أكبر من صفر`);
        return false;
      }
    }

    if (tamidData.request_shipping === "1") {
      if (tamidData.receiver_short_address?.length !== 8) {
        toast.error("العنوان المختصر يجب أن يكون 8 خانات بالضبط");
        return false;
      }

      if (tamidData.receiver_postal_code?.length !== 5) {
        toast.error("الرمز البريدي يجب أن يكون 5 أرقام بالضبط");
        return false;
      }
    }

    if (!mainImage && !adData?.image) {
      toast.error("الرجاء إضافة صورة");
      return false;
    }

    if (!acceptedTerms) {
      toast.error(translate?.terms_error || "يجب الموافقة على الشروط والأحكام");
      return false;
    }

    if (!tamidData.payment_method) {
      toast.error("يجب اختيار طريقة الدفع");
      return false;
    }

    return true;
  };

  const handleMainImageChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const validTypes = ["image/jpeg", "image/jpg", "image/png"];
    if (!validTypes.includes(file.type)) {
      toast.error(
        translate?.invalid_image_type || "Only JPG, JPEG, PNG allowed"
      );
      return;
    }
    setMainImage({ file, preview: URL.createObjectURL(file) });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setLoading(true);

    try {
      const formPayload = new FormData();

      Object.entries(tamidData).forEach(([key, value]) => {
        if (
          key === "shipment_type" &&
          (tamidData.request_shipping === "0" ||
            tamidData.request_shipping === 0)
        ) {
          return;
        }
        formPayload.append(key, value);
      });

      if (adData?.image) {
        const response = await fetch(adData.image);
        const blob = await response.blob();
        const filename = adData.image.split("/").pop();
        const file = new File([blob], filename, { type: blob.type });
        formPayload.append("image", file);
      }

      const endpoint = "order/create-order-item";

      const response = await axiosApp.post(endpoint, formPayload, {
        headers: {
          "Content-Type": "multipart/form-data",
          Authorization: `Bearer ${token}`,
          "API-TOKEN": token,
        },
      });

      // اطبع FormData لو حابب
      for (let pair of formPayload.entries()) {
        console.log(pair[0], pair[1]);
      }

      if (response.data.error === false) {
        const shipmentId = response.data.data?.shipment?.id;
        const paymentUrl = response.data.data?.payment_url;
        const hasShipmentType = !!tamidData.shipment_type;
        toast.success(response.data.message, { autoClose: 1000 });
        if (!hasShipmentType) {
          setTimeout(() => {
            toast.success(response.data.message, { autoClose: 1000 });

            navigate("/wasata/wasata-orders");
          }, 1500);
          return;
        }

        if (paymentUrl) {
          window.location.href = paymentUrl;
          return;
        }
        if (shipmentId) {
          const total = response.data?.data?.total;
          setTimeout(() => {
            toast.success(response.data.message, { autoClose: 1000 });
            navigate(`/offers/${shipmentId}`, {
              state: { total: total },
            });
          }, 1500);
          return;
        }

        setTimeout(() => {
          navigate("/wasata/wasata-orders");
        }, 1500);
      }
    } catch (error) {
      console.error("❌ Error:", error);
      if (error.response?.data) {
        if (error.response.data.message) {
          toast.error(error.response.data.message);
        }
        if (error.response.data.errors) {
          Object.values(error.response.data.errors).forEach((errArray) => {
            errArray.forEach((errMsg) => toast.error(errMsg));
          });
        }
      } else {
        toast.error("حدث خطأ في الاتصال بالسيرفر");
      }
    } finally {
      setLoading(false);
    }
  };

  const acceptShipping = [
    { value: 1, label: translate?.yes || "نعم" },
    { value: 0, label: translate?.no || "لا" },
  ];

  const paymentMethod = [
    {
      value: "creditcard",
      label: translate?.creditcard || "فيزا - ماستر كارد",
    },
    { value: "mada", label: translate?.mada },
    { value: "bank_transfer", label: translate?.bank_transfer },
  ];

  return (
    <>
      <form
        onSubmit={handleSubmit}
        className="mt-2 border border-gray-300 p-6 rounded-xl"
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="text-custom14 font-[500] text-secondary mb-1 mt-2 block">
              {translate?.client_phone_label}
            </label>
            <input
              type="text"
              value={user.mobile}
              disabled
              className="w-full border border-gray-300 p-3 rounded text-custom14 outline-none"
            />
          </div>
          <div>
            <label className="text-custom14 font-[500] text-secondary mb-1 mt-2 block">
              {translate?.afaq_ad_id}
            </label>
            <input
              type="text"
              name="item_id"
              disabled
              value={adData.id ? `#${adData.id}` : tamidData.item_id}
              onChange={handleChange}
              placeholder={translate?.enter_afaq_ad_id}
              className="w-full border border-gray-300 p-3 rounded text-custom14 outline-none"
            />
          </div>
        </div>
        <div>
          <label className="text-custom14  font-[500] text-secondary mb-2 mt-2 block">
            {translate?.nameAd || "اسم الاعلان"}
          </label>
          <input
            type="text"
            name="item_name"
            disabled
            value={tamidData.name || adData?.name || ""}
            onChange={handleChange}
            placeholder={adData?.name}
            className="w-full border border-gray-300 p-3 rounded text-custom14 outline-none"
          />
        </div>

        <div>
          <label className="text-custom14 font-[500] text-secondary mb-2 mt-2 block">
            {translate?.description}
          </label>
          <textarea
            name="description"
            value={tamidData.description || adData?.description || ""}
            onChange={handleChange}
            className="w-full border border-gray-300 resize-none h-[100px] p-3 rounded text-custom14 outline-none"
          />
        </div>
        <div className="grid grid-cols-12 md:grid-cols-2 gap-4">
          <div className="col-span-12">
            <label className="text-custom14 font-[500] text-secondary mb-1 mt-2 block">
              {translate?.amount_label}
            </label>
            <input
              type="number"
              name="amount"
              value={tamidData.amount}
              onChange={handleChange}
              disabled
              placeholder={translate?.amount_hint}
              className="w-full border border-gray-300 p-3 rounded text-custom14 outline-none"
            />
          </div>
          <div className="col-span-12">
            <label className="text-custom14 font-[500] text-secondary mb-1 mt-2 block">
              {translate?.commission_label}{" "}
              <span className="text-custom10 text-secondary font-[500] mx-1">
                {translate?.commission_note}
              </span>
            </label>
            <input
              type="number"
              name="commission"
              value={tamidData.commission}
              disabled
              readOnly
              className="w-full border border-gray-300 p-3 rounded text-custom14 outline-none"
            />
          </div>

          <div className="col-span-12">
            <label className="text-custom14 font-[500] text-secondary mb-1 mt-2 block">
              {translate?.taxes_label}
            </label>
            <input
              type="number"
              name="vat"
              value={tamidData.vat}
              disabled
              readOnly
              onChange={handleChange}
              placeholder={translate?.taxes_hint}
              className="w-full border border-gray-300 p-3 rounded text-custom14 outline-none"
            />
          </div>

          <div className="col-span-12">
            <label className="text-custom14 font-[500] text-secondary mb-1 mt-2 block">
              {translate?.total_label}
            </label>
            <input
              type="text"
              name="total"
              disabled
              readOnly
              value={tamidData.total}
              onChange={handleChange}
              placeholder={translate?.total_hint}
              className="w-full border border-gray-300 p-3 rounded text-custom14 outline-none"
            />
          </div>
        </div>
        <div className="col-span-12 md:col-span-6">
          <label className="text-custom14 font-[500] text-secondary mb-2 mt-2 block">
            {translate?.paymentMethod}
          </label>
          <Select
            className="relative z-[99999999] mb-[12px] text-custom12 font-[700]"
            placeholder={translate?.paymentMethod}
            options={paymentMethod}
            value={
              tamidData.payment_method
                ? paymentMethod.find(
                    (opt) => opt.value === tamidData.payment_method
                  )
                : null
            }
            onChange={(opt) =>
              setTamidData((prev) => ({
                ...prev,
                payment_method: opt?.value || "",
              }))
            }
            isClearable
          />
        </div>

        {tamidData.payment_method === "bank_transfer" && (
          <div>
            <label className="text-custom14 font-[500] text-secondary mb-1 mt-2 block">
              {translate?.transfer_owner_label}
            </label>
            <input
              type="text"
              name="bank_holder_name"
              value={tamidData.bank_holder_name}
              onChange={handleChange}
              placeholder={translate?.transfer_owner_hint}
              className="w-full border border-gray-300 p-3 rounded text-custom14 outline-none"
            />
          </div>
        )}

        {/* Upload Image */}
        {/* <div>
          <label className="text-custom14 font-[500] text-secondary mb-1 mt-6 block">
            {translate?.enter_product_or_service_description}
          </label>
          <div className="flex items-center gap-4 my-4">
            <label className="cursor-pointer border border-gray-300 rounded p-4 flex items-center justify-center">
              <img src={Gallery} alt="" className="w-10 h-10" />
              <input
                type="file"
                accept="image/*"
                onChange={handleMainImageChange}
                className="hidden"
              />
            </label>
            {mainImage && (
              <div className="relative">
                <img
                  src={mainImage.preview}
                  alt="preview"
                  className="w-24 h-24 object-cover rounded"
                />
                <FiTrash2
                  className="absolute top-0 right-0 cursor-pointer text-red-500"
                  onClick={() => setMainImage(null)}
                />
              </div>
            )}
          </div>
        </div> */}
        <h3 className="text-custom16 text-secondary font-[500] my-2">
          {translate?.mainPicture}
        </h3>
        {adData?.image && (
          <div className="my-4">
            <img
              src={adData.image}
              alt="Main item"
              className="w-[120px] h-[120px] object-cover rounded-[12px]"
            />
          </div>
        )}
        {adData?.gallery_images?.length > 0 && (
          <div>
            <h3 className="text-custom16 text-secondary font-[500] my-2">
              {translate?.otherPicture}
            </h3>
            {adData?.gallery_images?.length > 0 && (
              <div className="flex items-center gap-4 my-4 flex-wrap">
                {adData.gallery_images.map((img) => (
                  <img
                    key={img.id}
                    src={img.image}
                    alt="Gallery item"
                    className="w-[100px] h-[100px] object-cover rounded-[12px] border"
                  />
                ))}
              </div>
            )}
          </div>
        )}
        <div className="col-span-12"></div>
        {shippingData?.accepts_shipping === "1" && (
          <div className="col-span-12">
            <ShippingFormAd
              detailsData={tamidData}
              setDetailsData={(key, value) =>
                setTamidData((prev) => ({ ...prev, [key]: value }))
              }
            />
          </div>
        )}

        <div className="col-span-12 flex items-center gap-2">
          <label className="flex items-center gap-3 cursor-pointer select-none my-3">
            <input
              type="checkbox"
              checked={acceptedTerms}
              onChange={(e) => setAcceptedTerms(e.target.checked)}
              className="hidden"
            />

            {/* Custom Checkbox */}
            <div
              className={`w-5 h-5 flex items-center justify-center rounded border-2 transition
      ${
        acceptedTerms ? "bg-primary border-primary" : "border-gray-400 bg-white"
      }
    `}
            >
              {acceptedTerms && (
                <svg
                  className="w-4 h-4 text-white"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeWidth="3"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M5 13l4 4L19 7"
                  />
                </svg>
              )}
            </div>

            <span className="text-custom12 text-secondary font-[500]">
              {translate?.agree_to}
            </span>
          </label>

          <button
            type="button"
            className="text-primary text-custom12"
            onClick={() => setActiveModal("terms")}
          >
            {translate?.terms_conditions}
          </button>
        </div>
        <div>
          {loading ? (
            <LoadingCard />
          ) : (
            <button
              type="submit"
              className="w-full bg-primary text-white my-5 py-2 rounded hover:opacity-90"
            >
              {translate?.confirm}
            </button>
          )}
        </div>
      </form>
      {activeModal === "terms" && (
        <TermsAdModal onClose={() => setActiveModal(null)} />
      )}
    </>
  );
}
