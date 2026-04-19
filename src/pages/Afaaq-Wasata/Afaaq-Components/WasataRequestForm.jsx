import React, { useEffect, useRef, useState } from "react";
import toast, { Toaster } from "react-hot-toast";
import TermsModal from "./TermsModal";
import { useDispatch, useSelector } from "react-redux";
import axiosApp from "../../../utils/AxiosConfig";
import { useNavigate } from "react-router-dom";
import { getLanguageFiles } from "../../../slices/AppLanguage";
import { useTranslation } from "react-i18next";
import LoadingCard from "../../../components/LoadingCard";
import Select from "react-select";
import { label } from "framer-motion/client";

export default function WasataRequestForm() {
  const navigate = useNavigate();
  const [commissionData, setCommissionData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [activeModal, setActiveModal] = useState(null);

  const token = useSelector((state) => state.auth.token);
  const user = useSelector((state) => state.auth.user);
  const { items } = useSelector((state) => state.AppLanguage);
  const dispatch = useDispatch();
  const translate = items?.file_name;
  const { t } = useTranslation();
  const companyFields = [
    {
      name: "commercial_register",
      label: "tax_number_label",
      placeholder: "tax_number_hint",
    },
    {
      name: "short_address",
      label: "short_address_label",
      placeholder: "short_address_hint",
    },
    {
      name: "building_number",
      label: "building_number_label",
      placeholder: "building_number_hint",
    },
    {
      name: "district",
      label: "district_label",
      placeholder: "district_hint",
    },
    {
      name: "street",
      label: "street_label",
      placeholder: "street_hint",
    },
    {
      name: "postal_code",
      label: "postal_code_label",
      placeholder: "postal_code_hint",
    },
    {
      name: "city",
      label: "city_label",
      placeholder: "city_hint",
    },
  ];
  useEffect(() => {
    dispatch(getLanguageFiles());
  }, [dispatch]);
  const [acceptedTerms, setAcceptedTerms] = useState(false);

  const [tamidData, setTamidData] = useState({
    service_type: "",
    start_date: "",
    duration: "",
    sender_type: "",
    bank_holder_name: "",
    commercial_register: "",
    short_address: "",
    building_number: "",
    district: "",
    street: "",
    postal_code: "",
    city: "",
    provider_phone: "",
    amount: "",
    commission: "",
    vat: "",
    total: "",
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setTamidData((prev) => ({ ...prev, [name]: value }));
  };
  const validate = () => {
    const commonFields = [
      {
        name: "service_type",
        label: translate?.service_type_label || "نوع الخدمة",
      },
      {
        name: "start_date",
        label: translate?.service_start_label || "بداية الخدمة",
      },
      {
        name: "duration",
        label: translate?.holding_days_label || "عدد الأيام",
      },
      {
        name: "provider_phone",
        label: translate?.provider_phone_label || "رقم جوال مقدم الخدمة",
      },
      {
        name: "sender_type",
        label: translate?.account_type_label || "نوع الحساب",
      },
      {
        name: "bank_holder_name",
        label: translate?.transfer_owner_label || "اسم صاحب الحوالة",
      },
      { name: "amount", label: translate?.amount_label || "القيمة" },
      { name: "commission", label: translate?.commission_hint || "العمولة" },
      { name: "vat", label: translate?.taxes_label || "الضريبة" },
      { name: "total", label: translate?.total_label || "الإجمالي" },
    ];

    const requiredFields =
      tamidData.sender_type === "company"
        ? [
            ...commonFields,
            ...companyFields.map((f) => ({
              name: f.name,
              label: translate?.[f.label] || f.label,
            })),
          ]
        : commonFields;

    for (let field of requiredFields) {
      const value = tamidData[field.name];
      if (
        value === undefined ||
        value === null ||
        value.toString().trim() === ""
      ) {
        toast.error(`الرجاء إدخال ${field.label}`);
        return false;
      }
    }

    if (!acceptedTerms) {
      toast.error("يجب الموافقة على الشروط والأحكام");
      return false;
    }

    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setLoading(true);
    try {
      const formPayload = new FormData();
      Object.entries(tamidData).forEach(([key, value]) => {
        formPayload.append(key, value);
      });

      const response = await axiosApp.post("order/create-order", formPayload, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.data.error) {
        toast.success(response.data.message, { autoClose: 1500 });
        setTimeout(() => navigate("/wasata/wasata-orders"), 1500);
      } else {
        // toast.error(response.data?.message);
      }
    } catch (err) {
      toast.error("حدث خطأ في الإرسال");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const fetchCommissions = async () => {
      const res = await axiosApp.get("order/commissions", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setCommissionData(res.data.data);
    };

    fetchCommissions();
  }, []);

  useEffect(() => {
    if (!commissionData || !tamidData.amount) return;

    const amount = parseFloat(tamidData.amount) || 0;
    let commission = 0;

    for (const rule of commissionData.order_commission_rules) {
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
    const vat = (commission * commissionData.vat_value) / 100;
    const total = amount + commission + vat;

    setTamidData((prev) => ({
      ...prev,
      commission: commission.toFixed(0),
      vat: vat.toFixed(2),
      total: total.toFixed(2),
    }));
  }, [tamidData.amount, commissionData]);

  const dayOptions = [
    { value: "sunday", label: translate?.sunday },
    { value: "monday", label: translate?.monday },
    { value: "tuesday", label: translate?.tuesday },
    { value: "wednesday", label: translate?.wednesday },
    { value: "thursday", label: translate?.thursday },
  ];

  const accountOptions = [
    { value: "individual", label: translate?.person },
    { value: "company", label: translate?.company },
  ];

  return (
    <>
      <Toaster position="top-center" />

      <form
        onSubmit={handleSubmit}
        className="mt-6 border border-gray-300 p-6 rounded-xl"
      >
        <div className="grid grid-cols-12 gap-4">
          <div className="col-span-12 md:col-span-6">
            <label className="text-custom14 font-[500] text-secondary mb-1 block">
              {translate?.client_phone_label}
            </label>
            <input
              className="w-full border border-gray-300 p-3 rounded text-custom14 outline-none"
              type="text"
              value={user.mobile?.startsWith("966") ? user.mobile.slice(3) : user.mobile}
              disabled
            />
          </div>

          <div className="col-span-12 md:col-span-6">
            <label className="text-custom14 font-[500] text-secondary mb-1 block">
              {translate?.provider_phone_label}
            </label>
            <input
              className="w-full border border-gray-300 p-3 rounded text-custom14 outline-none"
              type="text"
              name="provider_phone"
              value={tamidData.provider_phone}
              placeholder="5xxxxxxxx"
              onChange={handleChange}
            />
          </div>

          <div className="col-span-12 md:col-span-6">
            <label className="text-custom14 font-[500] text-secondary mb-1 block">
              {translate?.service_type_label}
            </label>
            <input
              className="w-full border border-gray-300 p-3 rounded text-custom14 outline-none"
              type="text"
              name="service_type"
              placeholder={translate?.service_type_hint}
              value={tamidData.service_type}
              onChange={handleChange}
            />
          </div>

          <div className="col-span-12 md:col-span-6">
            <label className="text-custom14 font-[500] text-secondary mb-1 block">
              {translate?.service_start_label}
            </label>
            <Select
              className="text-custom12"
              placeholder={translate?.service_start_hint}
              options={dayOptions}
              value={
                dayOptions.find((o) => o.value === tamidData.start_date) || null
              }
              onChange={(opt) =>
                handleChange({
                  target: { name: "start_date", value: opt.value },
                })
              }
            />
          </div>

          {/* Duration */}
          <div className="col-span-12 md:col-span-6">
            <label className="text-custom14 font-[500] text-secondary mb-1 block">
              {translate?.holding_days_label}
            </label>
            <input
              className="w-full border border-gray-300 p-3 rounded text-custom12 outline-none"
              type="number"
              name="duration"
              placeholder={translate?.holding_days_hint}
              value={tamidData.duration}
              onChange={handleChange}
            />
          </div>

          <div className="col-span-12 md:col-span-6">
            <label className="text-custom14 font-[500] text-secondary mb-1 block">
              {translate?.account_type_label}
            </label>
            <Select
              className="text-custom12"
              placeholder={translate?.account_type_hint}
              options={accountOptions}
              value={
                accountOptions.find((o) => o.value === tamidData.sender_type) ||
                null
              }
              onChange={(opt) =>
                handleChange({
                  target: { name: "sender_type", value: opt.value },
                })
              }
            />
          </div>

          {/* Company Fields */}
          {tamidData.sender_type === "company" && (
            <>
              <div className="col-span-12">
                <h2 className="font-[700] text-custom22 my-4 text-secondary text-center">
                  {translate?.national_address_title}
                </h2>
              </div>

              {companyFields.map((field) => (
                <div key={field.name} className="col-span-12 md:col-span-6">
                  <label className="block mb-1 text-custom12 font-[500] text-secondary">
                    {translate && translate[field.label]}
                  </label>

                  <input
                    className="w-full text-custom12 border border-gray-300 p-2 rounded focus:outline-none focus:ring-2 focus:ring-blue-400 transition"
                    name={field.name}
                    value={tamidData[field.name] || ""}
                    placeholder={translate && translate[field.placeholder]}
                    onChange={handleChange}
                    type="text"
                  />
                </div>
              ))}
            </>
          )}

          {/* Bank Holder */}
          <div className="col-span-12">
            <label className="text-custom14 font-[500] text-secondary mb-1 block">
              {translate?.transfer_owner_label}
            </label>
            <input
              className="w-full border border-gray-300 p-3 rounded text-custom14 outline-none"
              type="text"
              name="bank_holder_name"
              placeholder={translate?.transfer_owner_label}
              value={tamidData.bank_holder_name}
              onChange={handleChange}
            />
          </div>

          {/* Amount */}
          <div className="col-span-12">
            <label className="text-custom14 font-[500] text-secondary mb-1 block">
              {translate?.amount_label}
            </label>
            <input
              className="w-full border border-gray-300 p-3 rounded text-custom14 outline-none"
              type="number"
              name="amount"
              placeholder={translate?.amount_label}
              value={tamidData.amount}
              onChange={handleChange}
            />
          </div>

          {/* Commission */}
          <div className="col-span-12">
            <label className="text-custom14 font-[500] text-secondary mb-1 block">
              {translate?.commission_hint}{" "}
              <span className="text-custom10 text-secondary font-[500] mx-2">
                ({translate?.commission_note})
              </span>
            </label>
            <input
              className="w-full border border-gray-300 p-3 rounded text-custom14 outline-none"
              type="number"
              name="commission"
              value={tamidData.commission}
              readOnly
            />
          </div>

          {/* VAT */}
          <div className="col-span-12">
            <label className="text-custom14 font-[500] text-secondary mb-1 block">
              {translate?.taxes_label}
            </label>
            <input
              className="w-full border border-gray-300 p-3 rounded text-custom14 outline-none"
              type="number"
              readOnly
              name="vat"
              value={tamidData.vat}
              onChange={handleChange}
            />
          </div>

          {/* Total */}
          <div className="col-span-12">
            <label className="text-custom14 font-[500] text-secondary mb-1 block">
              {translate?.total_label}
            </label>
            <input
              className="w-full border border-gray-300 p-3 rounded text-custom14 outline-none"
              type="text"
              readOnly
              name="total"
              value={tamidData.total}
              onChange={handleChange}
            />
          </div>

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

          <div className="col-span-12">
            {loading ? (
              <LoadingCard />
            ) : (
              <button
                type="submit"
                className="w-full bg-primary text-white p-3 rounded hover:opacity-90"
              >
                {translate?.submit}
              </button>
            )}
          </div>
        </div>
      </form>

      {activeModal === "terms" && (
        <TermsModal isOpen={true} onClose={() => setActiveModal(null)} />
      )}
    </>
  );
}
