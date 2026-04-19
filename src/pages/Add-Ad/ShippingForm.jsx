import React, { useRef, useState, useEffect } from "react";
import {
  FaBoxOpen,
  FaRulerCombined,
  FaRulerHorizontal,
  FaRulerVertical,
  FaWeightHanging,
} from "react-icons/fa";
import { useSelector } from "react-redux";
import Select from "react-select";

export default function ShippingForm({ detailsData, setDetailsData, product }) {
  const { items: languageItems } = useSelector((state) => state.AppLanguage);
  const translate = languageItems?.file_name || { yes: "نعم", no: "لا" };

  const [shortAddress, setShortAddress] = useState(Array(8).fill(""));
  const [postalCode, setPostalCode] = useState(["0", "0", "0", "0", "0"]);

  useEffect(() => {
    if (!product?.shipping_details) {
      // لو إعلان جديد
      setPostalCode(["0", "0", "0", "0", "0"]);
      setDetailsData("postal_code", "00000");

      setShortAddress(Array(8).fill(""));
      setDetailsData("short_address", "");
      return;
    }

    // Postal Code
    const postal =
      product.shipping_details.postal_code?.padEnd(5, "0").slice(0, 5) ||
      "00000";

    setPostalCode(postal.split(""));
    setDetailsData("postal_code", postal);

    // Short Address
    const short =
      product.shipping_details.short_address?.padEnd(8, "").slice(0, 8) || "";

    setShortAddress(short.split(""));
    setDetailsData("short_address", short);
  }, [product]);

  // Options
  const acceptWasata = [
    { value: 1, label: translate.yes },
    { value: 0, label: translate.no },
  ];
  const acceptShipping = [
    { value: 1, label: translate.yes },
    { value: 0, label: translate.no },
  ];
  const shippingType = [
    { value: "private", label: translate.private },
    { value: "afaq", label: translate.afaq },
  ];
  const shippingTypeBox = [
    { value: "normal", label: translate.normal },
    { value: "cold", label: translate.cold },
  ];
  const pickupType = [
    { value: "1", label: translate.delivery_from_seller_house },
    { value: "0", label: translate.delivery_by_shipping_company },
  ];

  // Current values
  const acceptWasataValue = Number(
    detailsData?.accepts_wasata ?? product?.accepts_wasata ?? 0
  );
  const acceptShippingValue = Number(
    detailsData?.accepts_shipping ?? product?.accepts_shipping ?? 0
  );
  const shippingTypeValue =
    detailsData?.shipment_type ?? product?.shipment_type ?? "";
  const packageTypeValue =
    detailsData?.package_type ?? product?.shipping_details?.package_type ?? "";
  const addPickupValue =
    detailsData?.add_pickup != null
      ? detailsData.add_pickup.toString()
      : (product?.shipping_details?.add_pickup ?? 0).toString();

  // Handlers
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setDetailsData(name, value);
  };

  const handleShortAddressChange = (e, index) => {
    let val = e.target.value.toUpperCase();
    val = index < 4 ? val.replace(/[^A-Z]/g, "") : val.replace(/[^0-9]/g, "");
    const newAddress = [...shortAddress];
    newAddress[index] = val ? val[0] : "";
    setShortAddress(newAddress);
    setDetailsData("short_address", newAddress.join(""));

    if (val && index < 7)
      document.getElementById(`short-${index + 1}`)?.focus();
  };

  const handleShortKeyDown = (e, index) => {
    if (e.key === "Backspace") {
      const newAddress = [...shortAddress];
      if (newAddress[index]) newAddress[index] = "";
      else if (index > 0)
        document.getElementById(`short-${index - 1}`)?.focus();
      setShortAddress(newAddress);
      setDetailsData("short_address", newAddress.join(""));
    }
  };

  const handlePostalChange = (e, index) => {
    let val = e.target.value.replace(/[^0-9]/g, "");

    const newPostal = [...postalCode];

    if (val) {
      newPostal[index] = val[0];
      setPostalCode(newPostal);
      setDetailsData("postal_code", newPostal.join(""));

      if (index < newPostal.length - 1) {
        document.getElementById(`postal-${index + 1}`)?.focus();
      }
    }
  };

  const handlePostalKeyDown = (e, index) => {
    if (e.key === "Backspace") {
      const newPostal = [...postalCode];

      newPostal[index] = "0";

      setPostalCode(newPostal);
      setDetailsData("postal_code", newPostal.join(""));

      if (index > 0) {
        document.getElementById(`postal-${index - 1}`)?.focus();
      }
    }
  };

  useEffect(() => {}, [detailsData]);

  return (
    <>
      <div className="my-[10px]">
        <hr className="mt-[30px] pt-[10px]" />
      </div>

      {/* Accepts Wasata */}
      <div className="col-span-12 md:col-span-6">
        <label className="text-custom14 font-[500] text-secondary mb-2 block">
          {translate.accepts_wasata}
        </label>
        <Select
          className="mb-2 text-custom12 font-[700]"
          options={acceptWasata}
          value={
            acceptWasata.find((o) => o.value === acceptWasataValue) || null
          }
          onChange={(opt) =>
            setDetailsData("accepts_wasata", Number(opt.value))
          }
        />
      </div>

      {/* Accepts Shipping */}
      {acceptWasataValue === 1 && (
        <div className="col-span-12 md:col-span-6">
          <label className="text-custom14 font-[500] text-secondary mb-2 block">
            {translate.accepts_shipping}
          </label>
          <Select
            className="mb-2 text-custom12 font-[700]"
            options={acceptShipping}
            value={
              acceptShipping.find((o) => o.value === acceptShippingValue) ||
              null
            }
            onChange={(opt) =>
              setDetailsData("accepts_shipping", Number(opt?.value ?? 0))
            }
            isClearable
          />
        </div>
      )}

      {/* Shipment Type */}
      {acceptShippingValue === 1 && (
        <div className="col-span-12 md:col-span-6">
          <label className="text-custom14 font-[500] text-secondary mb-2 block">
            {translate.shipment_type}
          </label>
          <Select
            className="mb-2 text-custom12 font-[700]"
            options={shippingType}
            placeholder={translate.select}
            value={
              shippingType.find((o) => o.value === shippingTypeValue) || null
            }
            onChange={(opt) =>
              setDetailsData("shipment_type", opt?.value ?? "")
            }
            isClearable
          />
        </div>
      )}

      {/* Shipping Details */}
      {acceptShippingValue === 1 && shippingTypeValue === "afaq" && (
        <>
          {/* Short Address */}
          <div>
            <label className="text-custom14 mt-[10px] font-[500] text-secondary mb-2 block">
              {translate.short_address}
            </label>
            <div className="flex gap-2 justify-end" dir="ltr">
              {shortAddress.map((val, idx) => (
                <input
                  key={idx}
                  id={`short-${idx}`}
                  type="text"
                  value={val || ""}
                  maxLength={1}
                  onChange={(e) => handleShortAddressChange(e, idx)}
                  onKeyDown={(e) => handleShortKeyDown(e, idx)}
                  className="w-10 h-12 text-center text-primary font-[700] border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                  translate="no"
                />
              ))}
            </div>
          </div>

          {/* Postal Code */}
          <div>
            <label className="text-custom14 mt-[10px] font-[500] text-secondary mb-2 block">
              {translate.postal_code}
            </label>
            <div className="flex gap-2 justify-end mb-4" dir="ltr">
              {postalCode.map((val, idx) => (
                <input
                  key={idx}
                  id={`postal-${idx}`}
                  type="text"
                  value={val || ""}
                  maxLength={1}
                  translate="no"
                  onChange={(e) => handlePostalChange(e, idx)}
                  onKeyDown={(e) => handlePostalKeyDown(e, idx)}
                  className="w-10 h-12 text-center text-primary font-[500] border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                />
              ))}
            </div>
          </div>

          {/* Box & Dimensions */}
          <div className="grid grid:cols-1 md:grid-cols-5 gap-6">
            {[
              {
                name: "box_count",
                icon: <FaBoxOpen />,
                label: translate.box_count,
              },
              {
                name: "weight",
                icon: <FaWeightHanging />,
                label: translate.weight,
              },
              {
                name: "length",
                icon: <FaRulerVertical />,
                label: translate.length,
              },
              {
                name: "width",
                icon: <FaRulerHorizontal />,
                label: translate.width,
              },
              {
                name: "height",
                icon: <FaRulerCombined />,
                label: translate.height,
              },
            ].map(({ name, icon, label }) => (
              <div key={name}>
                <label className="flex items-center gap-2 text-custom12 font-[700] text-secondary mb-2">
                  {label} {icon}
                </label>
                <input
                  type={name === "box_count" ? "number" : "text"}
                  name={name}
                  value={
                    detailsData[name] ?? product?.shipping_details?.[name] ?? ""
                  }
                  onChange={handleInputChange}
                  className="mt-1 block w-full border border-gray-300 rounded-md p-2"
                />
              </div>
            ))}
          </div>

          {/* Package Type */}
          <div className="col-span-12 md:col-span-6">
            <label className="text-custom14 mt-[10px] font-[500] text-secondary mb-2 block">
              {translate.package_type}
            </label>
            <Select
              className="mb-2 text-custom12 font-[700]"
              options={shippingTypeBox}
              placeholder={translate.select}
              translate="no"
              value={
                shippingTypeBox.find((o) => o.value === packageTypeValue) ||
                null
              }
              onChange={(opt) =>
                setDetailsData("package_type", opt?.value ?? "")
              }
              isClearable
            />
          </div>

          {/* Pickup Type */}
          <div className="col-span-12 md:col-span-6">
            <label className="text-custom14 mt-[10px] font-[500] text-secondary mb-2 block">
              {translate.pickup_type}
            </label>
            <Select
              className="mb-2 text-custom12 font-[700]"
              translate="no"
              placeholder={translate.select}
              options={pickupType}
              value={pickupType.find((o) => o.value === addPickupValue) || null}
              onChange={(opt) =>
                setDetailsData("add_pickup", opt?.value ?? "0")
              }
              isClearable={false}
            />
          </div>
        </>
      )}
    </>
  );
}
