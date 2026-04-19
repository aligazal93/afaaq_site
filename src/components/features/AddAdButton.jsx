import React, { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { CiCirclePlus } from "react-icons/ci";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { getLanguageFiles } from "../../slices/AppLanguage";
import LoginModal from "./LoginModal";
import OtpModal from "./OtpModal";
import AgreementAd from "../../pages/Add-Ad/AgreementAd";

export default function AddAdButton() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { token } = useSelector((state) => state.auth);
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [showOtpModal, setShowOtpModal] = useState(false);
  const [otpPhone, setOtpPhone] = useState("");
  const [showAddAdModal, setShowAddAdModal] = useState(false);

  const { items } = useSelector((state) => state.AppLanguage);
  const translate = items?.file_name;
  useEffect(() => {
    dispatch(getLanguageFiles());
  }, [dispatch]);

  const handleClick = () => {
    if (token) {
      setShowAddAdModal(true);
    } else {
      setShowLoginModal(true);
    }
  };
  return (
    <div>
      <button
        className="flex items-center justify-center text-center w-[100px] bg-primary text-white py-[10px] px-0 rounded-lg text-custom12 hover:bg-secondary duration-300"
        onClick={handleClick}
        aria-label={translate?.createAdd || "Create item"}
      >
        <CiCirclePlus className="mx-[6px]" />
        {translate?.createAdd || "Create"}
      </button>
      {showAddAdModal && (
        <AgreementAd
          isOpen={showAddAdModal}
          onClose={() => setShowAddAdModal(false)}
        />
      )}

      {showLoginModal && (
        <LoginModal
          isOpen={true}
          onClose={() => setShowLoginModal(false)}
          onSwitchToSignUp={() => {
            setShowLoginModal(false);
            setActiveModal("signup");
          }}
          onSuccess={(phoneNumber) => {
            setShowLoginModal(false);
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
  );
}
