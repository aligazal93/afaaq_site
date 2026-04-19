import React, { useRef, useState } from "react";
import {
  FaBoxOpen,
  FaRulerCombined,
  FaRulerHorizontal,
  FaRulerVertical,
  FaWeightHanging,
} from "react-icons/fa";
import { useSelector } from "react-redux";
import Select from "react-select";
import LocationShipping from "./LocationShipping";

export default function ShippingFormAd({
  detailsData,
  setDetailsData,
  // product,
}) {
  const { items: languageItems } = useSelector((state) => state.AppLanguage);
  const translate = languageItems?.file_name || { yes: "نعم", no: "لا" };
  const inputRef = useRef(null);

  const [shortAddress, setShortAddress] = useState(Array(8).fill(""));
  const [postalCode, setPostalCode] = useState(["0", "0", "0", "0", "0"]);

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
    { value: "normal", label: translate?.normal },
    { value: "cold", label: translate?.cold },
  ];

  // const acceptShippingValue = detailsData.accepts_shipping || 0;
  const shippingTypeValue = detailsData.shipment_type || "";

  const handleChange = (e) => {
    const { name, value } = e.target;
    setDetailsData(name, value);
  };

  const handleShortAddressChange = (e, index) => {
    let value = e.target.value.toUpperCase();

    if (index < 4) {
      value = value.replace(/[^A-Z]/g, "");
    } else {
      value = value.replace(/[^0-9]/g, "");
    }

    if (!value) return;

    const newAddress = [...shortAddress];
    newAddress[index] = value[0];
    setShortAddress(newAddress);

    setDetailsData("receiver_short_address", newAddress.join(""));
    if (index < 7) {
      document.getElementById(`short-${index + 1}`)?.focus();
    }
  };
  const handleKeyDown = (e, index) => {
    if (e.key === "Backspace") {
      const newAddress = [...shortAddress];

      if (newAddress[index]) {
        newAddress[index] = "";
      } else if (index > 0) {
        document.getElementById(`short-${index - 1}`)?.focus();
      }

      setShortAddress(newAddress);
      setDetailsData("receiver_short_address", newAddress.join(""));
    }
  };

  const handlePostalCodeChange = (e, index) => {
    let val = e.target.value.replace(/[^0-9]/g, "");

    const newPostal = [...postalCode];

    if (val) {
      newPostal[index] = val[0];
      setPostalCode(newPostal);
      setDetailsData("receiver_postal_code", newPostal.join(""));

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
      setDetailsData("receiver_postal_code", newPostal.join(""));

      if (index > 0) {
        document.getElementById(`postal-${index - 1}`)?.focus();
      }
    }
  };

  const requestShipping = [
    { value: 1, label: translate?.yes || "نعم" },
    { value: 0, label: translate?.no || "لا" },
  ];

  const handleLocationChange = (locationData) => {
    setDetailsData("receiver_latitude", locationData.receiver_latitude);
    setDetailsData("receiver_longitude", locationData.receiver_longitude);
    setDetailsData("receiver_country", locationData.receiver_country);
    setDetailsData("receiver_city", locationData.receiver_city);
    setDetailsData("receiver_region", locationData.receiver_region);
    setDetailsData("receiver_address", locationData.receiver_address);
  };

  return (
    <>
      <div className="my-[10px]">
        <hr className="mt-[30px] pt-[10px]" />
      </div>
      {/* <div>
        <h3 className="text-custom14 text-secondary font-[500] my-2">
          {translate?.request_shipping}
        </h3>
        <Select
          className="mb-[12px] text-custom12 font-[700]"
          placeholder={translate?.accepts_shipping}
          options={requestShipping}
          value={
            detailsData.request_shipping === ""
              ? null
              : requestShipping.find(
                  (o) => o.value === detailsData.request_shipping,
                )
          }
          onChange={(opt) =>
            setDetailsData("request_shipping", opt?.value ?? "")
          }
          isClearable
        />
      </div> */}

      <>
        {/* <div className="col-span-12 md:col-span-6">
            <label className="text-custom14 font-[500] text-secondary mb-2 block">
              {translate?.shipment_type}
            </label>

            <Select
              className="mb-2 text-custom12 font-[700]"
              placeholder={translate?.shipment_type}
              options={shippingType}
              value={
                shippingType.find((o) => o.value === shippingTypeValue) || null
              }
              onChange={(opt) =>
                setDetailsData("shipment_type", opt?.value ?? "")
              }
              isClearable
            />
          </div> */}

        <div>
          <label className="text-custom14 mt-[10px] font-[500] text-secondary mb-2 block">
            {translate?.short_address}
          </label>

          <div className="flex gap-2 justify-end" dir="ltr">
            {shortAddress.map((val, index) => (
              <input
                key={index}
                id={`short-${index}`}
                type="text"
                translate="no"
                value={
                  detailsData.receiver_short_address
                    ? detailsData.receiver_short_address[index] || ""
                    : detailsData?.receiver_short_address?.[index] || ""
                }
                maxLength={1}
                onChange={(e) => handleShortAddressChange(e, index)}
                onKeyDown={(e) => handleKeyDown(e, index)}
                className="w-10 h-12 text-center text-primary font-[700] border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
              />
            ))}
          </div>
        </div>

        <div>
          <label className="text-custom14 mt-[10px] font-[500] text-secondary mb-2 block">
            {translate?.postal_code}
          </label>

          <div className="flex gap-2 justify-end mb-4" dir="ltr">
            {postalCode.map((val, index) => (
              <input
                key={index}
                id={`postal-${index}`}
                translate="no"
                type="text"
                value={postalCode[index]}
                maxLength={1}
                dir="ltr"
                onChange={(e) => handlePostalCodeChange(e, index)}
                onKeyDown={(e) => handlePostalKeyDown(e, index)}
                className="w-10 h-12 text-center text-primary font-[500] border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
              />
            ))}
          </div>
        </div>

        <div translate="no" className="notranslate">
          <LocationShipping onLocationChange={handleLocationChange} />
        </div>
      </>
    </>
  );
}
