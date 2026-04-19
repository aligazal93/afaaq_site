import React, { useEffect, useState } from "react";
import { CiCirclePlus } from "react-icons/ci";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { getLanguageFiles } from "../../slices/AppLanguage";
import { useTranslation } from "react-i18next";
import MainBreadcrumb from "../../components/MainBreadcrumb";
import LoginModal from "../../components/features/LoginModal";
import OtpModal from "../../components/features/OtpModal";

export default function ChooseServ() {
  const { items } = useSelector((state) => state.AppLanguage);
  const { token, user } = useSelector((state) => state.auth);
  const [activeModal, setActiveModal] = useState(null);
  const [showOtpModal, setShowOtpModal] = useState(false);
  const [otpPhone, setOtpPhone] = useState("");

  const dispatch = useDispatch();
  const translate = items?.file_name;
  const { t } = useTranslation();

  useEffect(() => {
    dispatch(getLanguageFiles());
  }, [dispatch]);

  const navigate = useNavigate();

  const handleWasataRequest = () => {
    if (token) {
      navigate("/wasata/wasata-request");
    } else {
      setActiveModal("login");
    }
  };

  const handleWasataAd = () => {
    if (token) {
      navigate("/wasata/wasata-Ad");
    } else {
      setActiveModal("login");
    }
  };

  return (
    <>
      <MainBreadcrumb />
      <div className="w-full bg-white py-16">
        <div className="mx-auto max-w-7xl px-4">
          <div className="mb-12 text-center">
            <h3 className="mb-3 text-custom22 font-bold text-secondary">
              {translate?.choose_service_title}
            </h3>
            <p className="text-custom16 font-bold text-gray-600">
              {translate?.choose_service_description}
            </p>
          </div>

          <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
            <div className="rounded-xl border border-gray-200 bg-gray-50 p-8 text-center transition hover:shadow-lg">
              <h3 className="mb-4 text-custom20 font-bold text-gray-900">
                {translate?.order_service_title}
              </h3>

              <p className="mb-6 leading-relaxed text-gray-600">
                {translate?.order_service_description}
              </p>

              <button
                onClick={handleWasataRequest}
                className="inline-flex items-center gap-2 rounded-lg bg-primary px-6 py-3 text-sm font-semibold text-white transition hover:bg-primary/90"
              >
                <CiCirclePlus className="text-xl" />
                {translate?.order_service_cta}
              </button>
            </div>

            <div className="rounded-xl border border-gray-200 bg-gray-50 p-8 text-center transition hover:shadow-lg">
              <h3 className="mb-4 text-custom20 font-bold text-gray-900">
                {translate?.ad_service_title}
              </h3>

              <p className="mb-6 text-custom14 leading-relaxed text-gray-600">
                {translate?.ad_service_description}
              </p>

              <button
                onClick={handleWasataAd}
                className="inline-flex items-center gap-2 rounded-lg bg-primary px-6 py-3 text-sm font-semibold text-white transition hover:bg-primary/90"
              >
                <CiCirclePlus className="text-xl" />
                {translate?.ad_service_cta}
              </button>
            </div>
          </div>
        </div>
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
