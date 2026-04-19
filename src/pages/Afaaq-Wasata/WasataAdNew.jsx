import React, { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useLocation, useNavigate } from "react-router-dom";
import LoginModal from "../../components/features/LoginModal";
import OtpModal from "../../components/features/OtpModal";
import axiosApp from "../../utils/AxiosConfig";
import toast from "react-hot-toast";
import LoadingCard from "../../components/LoadingCard";
import ExplainationServ from "./Afaaq-Components/ExplainationServ";
import Select from "react-select";

export default function WasataAdNew() {
  const { items } = useSelector((state) => state.AppLanguage);
  const location = useLocation();
  const { productId } = location.state || {};
  const dispatch = useDispatch();
  const translate = items?.file_name;
  const settings = useSelector((state) => state.settings.items);
  const navigate = useNavigate();
  const { token, user } = useSelector((state) => state.auth);
  const [activeModal, setActiveModal] = useState(null);
  const [showOtpModal, setShowOtpModal] = useState(false);
  const [adId, setAdId] = useState(productId || "");
  const [loading, setLoading] = useState(false);
  const { state } = useLocation();

  const [otpPhone, setOtpPhone] = useState("");

  const handleWasataAdRequest = async (e) => {
    e.preventDefault();
    if (!adId) {
      toast.error(translate?.enter_afaq_ad_id);
      return;
    }
    if (!token) {
      setActiveModal("login");
      return;
    }

    try {
      setLoading(true);
      const res = await axiosApp.get(`order/fetch-item/${adId}`, {
        params: {
          request_shipping: acceptShippingValue,
          shipment_type:
            acceptShippingValue === 1 ? shipmentTypeValue : undefined,
        },
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      if (res.data?.error) {
        toast.error(res.data.message);
        return;
      }
      navigate("/wasata/wasata-Ad-request", {
        state: {
          adData: res.data.data.item,
          from: window.location.href,
          shippingData: res.data.data.shipping,
          // productId: productId,
          productId: adId,
        },
      });
    } catch (error) {
      toast.error(translate?.noAdsFound);
    } finally {
      setLoading(false);
    }
  };

  const shippingType = [
    { value: "private", label: translate?.private || "Private" },
    { value: "afaq", label: translate?.afaq || "Afaq" },
  ];

  const acceptShipping = [
    { value: 1, label: translate?.yes || "نعم" },
    { value: 0, label: translate?.no || "لا" },
  ];

  const [acceptShippingValue, setAcceptShippingValue] = useState(null);
  const [shipmentTypeValue, setShipmentTypeValue] = useState("afaq");

  return (
    <>
      <div className="container grid grid-cols-12">
        <div className="col-span-12">
          <div className="my-[100px] w-[70%] box-shadow p-[16px] rounded-[12px] block mx-auto border border-grey">
            <img
              className="w-[250px] my-8 block mx-auto"
              src={settings?.company_logo}
              alt=""
            />
            <h4 className="text-secondary text-center font-[700]">
              {translate?.requestAfaqAd}
            </h4>
            <form className="w-[50%] mt-[30px] block mx-auto">
              <label className="text-custom16 text-primary font-[700] text-center block mx-auto">
                {translate?.afaq_ad_id}
              </label>
              <input
                type="number"
                min="1"
                value={adId}
                onChange={(e) => {
                  const value = e.target.value;
                  if (value === "" || Number(value) >= 1) {
                    setAdId(value);
                  }
                }}
                className="p-2 my-2 border border-grey text-center outline-none w-full rounded-[12px]"
              />

              <div className="col-span-12 md:col-span-6">
                <label className="text-custom14 font-[500] text-secondary mb-2 block">
                  {translate?.request_shipping}
                </label>

                <Select
                  className="mb-[12px] text-custom12 font-[700]"
                  placeholder={translate?.select}
                  options={acceptShipping}
                  onChange={(opt) => setAcceptShippingValue(opt?.value ?? null)}
                  isClearable
                />
              </div>

              {/* {acceptShippingValue === 1 && (
                <div className="col-span-12 md:col-span-6">
                  <label className="text-custom14 font-[500] text-secondary mb-2 block">
                    {translate?.shipment_type}
                  </label>

                  <Select
                    className="mb-2 text-custom12 font-[700]"
                    placeholder={translate?.shipment_type}
                    options={shippingType}
                    onChange={(opt) => setShipmentTypeValue(opt?.value ?? "")}
                    isClearable
                  />
                </div>
              )} */}

              {acceptShippingValue === 1 && (
                <div className="col-span-12 md:col-span-6">
                  <label className="text-custom14 font-[500] text-secondary mb-2 block">
                    {translate?.shipment_type}
                  </label>

                  <p className="p-2 border text-custom14 rounded-[8px] bg-gray-100 font-bold text-secondary">
                    {translate?.afaq}
                  </p>
                </div>
              )}

              {loading && (
                <div className="w-full block mx-auto p-[10px] text-white rounded-[8px] text-custom16 my-2 mb-[20px] bg-primary">
                  <LoadingCard />
                </div>
              )}
              <button
                onClick={handleWasataAdRequest}
                className="w-full block mx-auto p-[10px]  mt-6 text-white rounded-[8px] text-custom16 my-2 mb-[20px] bg-primary"
              >
                {translate?.fetch_item_details}
              </button>
            </form>
          </div>
        </div>
      </div>

      <div className="container grid grid-cols-1 gap-4">
        <ExplainationServ />
      </div>

      <div>
        {activeModal === "login" && (
          <LoginModal
            isOpen={activeModal === "login"}
            onClose={() => setActiveModal(null)}
            onSwitchToSignUp={() => setActiveModal("signup")}
            onSuccess={(phoneNumber) => {
              setActiveModal(null);
              setShowOtpModal(true);
              setOtpPhone(phoneNumber);
            }}
          />
        )}

        {showOtpModal && (
          <OtpModal
            isOpen={showOtpModal}
            phone={otpPhone}
            onClose={() => setShowOtpModal(false)}
            onSwitchToLogin={() => {
              setShowOtpModal(false);
              setActiveModal("login");
            }}
          />
        )}
      </div>
    </>
  );
}
