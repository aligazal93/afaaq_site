import React, { useEffect, useState } from "react";
import { FaRegEnvelope, FaTimes } from "react-icons/fa";
import { Link } from "react-router-dom";
import Ksa from "../../assets/images/ksa.png";
import { FcGoogle } from "react-icons/fc";
import { useTranslation } from "react-i18next";
import axiosApp from "../../utils/AxiosConfig";
import toast from "react-hot-toast";
import LoadingCard from "../LoadingCard";
// import OtpModal from "./OtpModal";
import { useDispatch, useSelector } from "react-redux";
import { getLanguageFiles } from "../../slices/AppLanguage";
export default function LoginModal({
  isOpen,
  onClose,
  onSwitchToSignUp,
  onSuccess,
}) {
  const [phone, setPhone] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const dispatch = useDispatch();
  const { items } = useSelector((state) => state.AppLanguage);
  const translate = items?.file_name;
  const settings = useSelector((state) => state.settings.items);

  useEffect(() => {
    dispatch(getLanguageFiles());
  }, [dispatch]);

  const { t } = useTranslation();
  if (!isOpen) return null;
  const handleOverlayClick = () => {
    onClose();
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!phone) {
      toast.error(translate?.phoneRequired);
      return;
    }
    if (!phone.startsWith("05")) {
      toast.error(t("startWith05"));
      return;
    }
    if (phone.length < 10) {
      toast.error(t("tenDigits"));
      return;
    }
    setError("");
    getOtp(phone);
  };

  const getOtp = async (phone) => {
    setIsLoading(true);
    try {
      const response = await axiosApp.get("get-otp", {
        params: {
          number: phone,
        },
      });
      if (response.data.error === false) {
        toast.success(response.data.message);
        onSuccess(phone);
      } else if (response.data.error === true) {
        toast.error(response.data.message);
      }
    } catch (error) {
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      <div
        className={`fixed inset-0 bg-[#000] z-[99999999] z-[99999] transition-opacity duration-300 ${
          isOpen ? "opacity-60 visible" : "opacity-0 invisible"
        }`}
        onClick={onClose}
      />

      <div
        className="fixed inset-0 bg-black/70 flex justify-center items-center z-[999999999]"
        onClick={onClose}
      >
        <div
          className="bg-white w-[90%] max-w-lg rounded-2xl shadow-xl p-6 relative z-[999999]"
          onClick={(e) => e.stopPropagation()}
        >
          <button
            className="absolute top-3 right-3 text-gray-500 hover:text-black"
            onClick={onClose}
          >
            <FaTimes size={20} />
          </button>

          {/* Title */}
          <h2 className="text-custom16 font-[700] mb-4 text-center">
            {translate?.loginTo} {settings.company_name}
          </h2>

          <form className="flex flex-col gap-2">
            <label className="font-[500] text-custom12 text-secondary">
              {translate?.loginWithMobile}
            </label>

            {/* Phone Input */}
            <div className="flex items-center gap-3 border rounded-lg p-3">
              <img src={Ksa} alt="" className="w-8 h-6 object-contain" />
              <input
                type="text"
                inputMode="numeric"
                value={phone}
                maxLength="10"
                onChange={(e) => setPhone(e.target.value.replace(/\D/g, ""))}
                placeholder={translate?.enterPhoneNumber + " ******* 05"}
                className="w-full outline-none text-custom14"
              />
            </div>

            {isLoading ? (
              <LoadingCard />
            ) : (
              <button
                type="button"
                onClick={handleSubmit}
                className="bg-primary text-white py-2 text-custom14 rounded-lg font-bold"
              >
                {translate?.login}
              </button>
            )}
            <div className="flex items-center">
              <h6 className="text-gray-500 ml-1 text-custom14 text-center leading-5">
                {translate?.agreeSignIn}
              </h6>
              <Link
                to="/terms"
                className="text-primary text-custom12 font-semibold"
              >
                {translate?.terms_conditions}
              </Link>
              <h4 className="text-primary px-1 text-custom12 font-semibold">
                {translate?.and}
              </h4>
              <Link
                to="/privacy"
                className="text-primary text-custom12 font-semibold"
              >
                {translate?.privacyPolicy}
              </Link>
            </div>

            {/* <h6 className="text-gray-500 text-custom14 text-center leading-5">
              {translate?.agreeSignIn}
              <Link
                to="/terms"
                className="text-primary text-custom12 font-semibold"
              >
                {translate?.termsService} {translate?.and} {}
                {translate?.privacyPolicy}
              </Link>
            </h6> */}
          </form>
        </div>
      </div>
    </>
  );
}
