import React, { useRef } from "react";
import { useSelector } from "react-redux";
import { Select } from "antd";

import {
  FaBoxOpen,
  FaRulerCombined,
  FaRulerHorizontal,
  FaRulerVertical,
  FaWeightHanging,
} from "react-icons/fa";
export default function ShipmentDetails({ data, setData }) {
  const { items: languageItems } = useSelector((state) => state.AppLanguage);
  const translate = languageItems?.file_name;
  const inputsRef = useRef([]);
  const handleChange = (e, index) => {
    if (e.target.value && index < 7) {
      inputsRef.current[index + 1]?.focus();
    }
  };
  const handleKeyDown = (e, index) => {
    if (e.key === "Backspace" && !e.target.value && index > 0) {
      inputsRef.current[index - 1]?.focus();
    }
  };

  const shippingTypeBox = [
    { value: "normal", label: translate?.normal },
    { value: "cold", label: translate?.cold },
  ];

  const pickupType = [
    { value: "1", label: translate.delivery_from_seller_house },
    { value: "0", label: translate.delivery_by_shipping_company },
  ];
  const paymentMethod = [
    { value: "creditcard", label: translate?.creditCard },
    { value: "mada", label: translate?.mada },
  ];
  return (
    <div className="grid grid:cols-1 md:grid-cols-12 gap-6">
      <div className="col-span-6">
        <label className="flex items-center gap-2 text-custom12  font-[700] text-secondary mb-2">
          {translate?.box_count} <FaBoxOpen size={18} color="#183153" />
        </label>
        <input
          type="number"
          name="box_count"
          // value={detailsData.box_count || ""}
          value={data.box_count || ""}
          onChange={(e) => setData({ ...data, box_count: e.target.value })}
          className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2"
        />
      </div>
      <div className="col-span-6">
        <label className="flex items-center gap-2 text-custom12 font-[700] text-secondary mb-2">
          {translate?.weight} <FaWeightHanging size={18} color="#183153" />{" "}
        </label>
        <input
          type="text"
          name="weight"
          value={data.weight || ""}
          onChange={(e) => {
            const value = Number(e.target.value);

            if (value <= 100) {
              setData({ ...data, weight: value });
            }
          }}
          className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2"
        />
      </div>
      <div className="col-span-12">
        <label className="flex items-center gap-2 text-custom16 font-[700] text-secondary">
          أبعاد الصندوق (اختياري)
        </label>
      </div>
      <div className="col-span-4">
        <label className="flex items-center gap-2  text-custom12 font-[700] text-secondary mb-2">
          {translate?.length} <FaRulerVertical size={18} color="#183153" />
        </label>
        <input
          type="text"
          name="length"
          value={data.length || ""}
          onChange={(e) => setData({ ...data, length: e.target.value })}
          className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2"
        />
      </div>
      <div className="col-span-4">
        <label className="flex items-center gap-2 text-custom12 font-[700] text-secondary mb-2">
          {translate?.width} <FaRulerHorizontal size={18} color="#183153" />
        </label>
        <input
          type="text"
          name="width"
          value={data.width || ""}
          onChange={(e) => setData({ ...data, width: e.target.value })}
          className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2"
        />
      </div>
      <div className="col-span-4">
        <label className="flex items-center gap-2 text-custom12 font-[700] text-secondary mb-2">
          {translate?.height}
          <FaRulerCombined size={18} color="#183153" />
        </label>
        <input
          type="text"
          name="height"
          value={data.height || ""}
          onChange={(e) => setData({ ...data, height: e.target.value })}
          className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2"
        />
      </div>
      <div className="col-span-12">
        <label className="block mt-[10px] text-custom14 font-[700] text-secondary mb-2">
          {translate?.shipment_description}
        </label>
        <textarea
          name="shipment_description"
          value={data.description || ""}
          onChange={(e) => setData({ ...data, description: e.target.value })}
          placeholder={translate?.shipment_description}
          className="block w-full border border-gray-300 rounded-md shadow-sm p-3 text-custom14 outline-none resize-none h-24"
        />
      </div>
      <div className="col-span-12 md:col-span-6">
        <label className="text-custom14 mt-[10px] font-[500] text-secondary mb-2 block">
          {translate.package_type}
        </label>
        <Select
          className="mb-2 p-2 text-custom12 font-[700] w-full"
          options={shippingTypeBox}
          translate="no"
          placeholder={translate?.package_type}
          value={data.package_type || undefined}
          onChange={(value) => setData({ ...data, package_type: value })}
          isClearable
        />
      </div>
      <div className="col-span-12 md:col-span-6">
        <label className="text-custom14 mt-[10px] font-[500] text-secondary mb-2 block">
          {translate.pickup_type}
        </label>
        <Select
          className="mb-2 p-2 text-custom12 font-[700] w-full"
          translate="no"
          options={pickupType}
          value={data.add_pickup || undefined}
          placeholder={translate?.pickup_type}
          onChange={(value) => setData({ ...data, add_pickup: value })}
          isClearable={false}
        />
      </div>

      <div className="col-span-12 md:col-span-6">
        <label className="text-custom14 mt-[10px] font-[500] text-secondary mb-2 block">
          {translate?.selectPaymentMethod || "اختر طريقة الدفع"}
        </label>

        <Select
          className="mb-2 p-2 text-custom12 font-[700] w-full"
          options={paymentMethod}
          placeholder={translate?.selectPaymentMethod}
          value={data.payment_method || undefined}
          onChange={(value) => setData({ ...data, payment_method: value })}
          allowClear
        />
      </div>

      {/* <div className="col-span-12">
        <label
          for="legalConfirm"
          class="flex items-center gap-3 cursor-pointer select-none"
        >
          <input
            type="checkbox"
            id="legalConfirm"
            required
            class="peer hidden"
          />

          <div
            class="mt-1 h-[25px] w-[35px] rounded border-2 border-gray-300
           flex items-center justify-center
           peer-checked:bg-primary
           peer-checked:border-primary
           transition"
          >
            <svg
              class="hidden peer-checked:block w-4 h-4 text-white"
              fill="none"
              stroke="currentColor"
              stroke-width="3"
              viewBox="0 0 24 24"
            >
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                d="M5 13l4 4L19 7"
              />
            </svg>
          </div>

          <span class="text-custom14 text-gray-700 leading-relaxed">
            أقر بأن المواد المشحونة متوافقة مع قوانين وأنظمة السلطات المحلية
            واشتراطات الأمن والسلامة. وأقر بأني أتحمل كامل المسؤولية القانونية
            في حال وجود أي مواد خطرة أو قابلة للاشتعال أو غير قانونية، وسأتحمل
            شخصيًا التبعات القانونية والإدارية أو الغرامات.
          </span>
        </label>
      </div> */}
    </div>
  );
}
