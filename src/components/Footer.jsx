import React, { useEffect, useState } from "react";
import {
  FaFacebook,
  FaInstagram,
  FaLinkedin,
  FaSnapchatGhost,
  FaTiktok,
  FaTwitter,
} from "react-icons/fa";
import { BiEnvelope, BiPhoneCall } from "react-icons/bi";
import { useTranslation } from "react-i18next";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { getLanguageFiles } from "../slices/AppLanguage";
import { useDispatch, useSelector } from "react-redux";
import LoginModal from "./features/LoginModal";
import OtpModal from "./features/OtpModal";
import AppStore from "../assets/images/appstore.png";
import Googleplay from "../assets/images/googleplay.png";
import SecureImage from "./features/SecureImage";
import { FaXTwitter } from "react-icons/fa6";
import { getAllSettings } from "../slices/Settings";

export default function Footer() {
  const { t } = useTranslation();
  const location = useLocation();
  const isWasata = location.pathname.startsWith("/wasata");
  const [activeModal, setActiveModal] = useState(null);
  const [otpPhone, setOtpPhone] = useState("");
  const [showOtpModal, setShowOtpModal] = useState(false);
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("subscribe");
  const settings = useSelector((state) => state.settings.items);
  const dispatch = useDispatch();
  const { items: languageItems } = useSelector((state) => state.AppLanguage);
  const translate = languageItems?.file_name;

  useEffect(() => {
    if (languageItems?.code) {
      dispatch(getAllSettings(languageItems.code));
    }
  }, [languageItems?.code]);

  useEffect(() => {
    dispatch(getLanguageFiles());
  }, [dispatch]);

  const { token } = useSelector((state) => state.auth);

  return (
    <footer
      className={`bg-[#333868] py-[50px] pb-[20px] ${
        isWasata ? "bg-[#333868]" : ""
      }`}
    >
      <div className="container mx-auto px-4 mt-[0px]">
        <div className="flex flex-col md:flex-row md:justify-between gap-8 md:gap-4">
          <div className="md:w-5/12 flex flex-col gap-4">
            <div className="w-40 aspect-w-4 aspect-h-1 bg-white px-[20px] py-[10px] rounded-md">
              <SecureImage
                src={settings?.footer_logo}
                alt="Afaq Al Syola Footer Logo"
                className="object-contain w-full h-full"
                priority={false}
              />
            </div>
            <p className="text-white text-custom16 font-[500] w-[85%] leading-[34px]">
              {settings?.footer_description}
            </p>
            <div className="flex gap-3 text-gray-600 text-xl">
              {settings?.facebook_link && (
                <a
                  href={settings.facebook_link}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Facebook"
                >
                  <FaTiktok color="white" />
                </a>
              )}
              {settings?.x_link && (
                <a
                  href={settings.x_link}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="X / Twitter"
                >
                  <FaXTwitter color="white" />
                </a>
              )}
              {settings?.linkedin_link && (
                <a
                  href={settings.linkedin_link}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="LinkedIn"
                >
                  <FaSnapchatGhost color="white" />
                </a>
              )}
            </div>
          </div>

          {/* Quick Links */}
          <div className="md:w-3/12 flex flex-col gap-4">
            <h2 className="text-custom18 text-white font-semibold">
              {translate?.quickLinks}
            </h2>
            <ul className="flex flex-col gap-2">
              <li>
                <Link
                  to="/about-us"
                  className="text-custom16 text-white font-[500] hover:text-primary transition"
                >
                  {translate?.aboutUs}
                </Link>
              </li>
              <li>
                <Link
                  to="/wasata/wasata-request"
                  className="text-custom16 text-white font-[500] hover:text-primary transition"
                >
                  فتح طلب وساطة
                </Link>
              </li>
              <li>
                {isWasata ? (
                  <Link
                    to="/wasata/contact-us"
                    className="text-custom16 text-white font-[500] hover:text-primary transition"
                  >
                    {translate?.contactUs}
                  </Link>
                ) : (
                  <Link
                    to="/contact-us"
                    className="text-custom16 text-white font-[500] hover:text-primary transition"
                  >
                    {translate?.contactUs}
                  </Link>
                )}
              </li>
              {token && (
                <li>
                  <button
                    onClick={() =>
                      navigate("/profile", {
                        state: { activeTab: "subscribe" },
                      })
                    }
                    className="text-custom16 text-white font-[500] hover:text-primary transition"
                  >
                    {translate?.subscription}
                  </button>
                </li>
              )}
              <li>
                <Link
                  to="/terms"
                  className="text-custom16 text-white font-[500] hover:text-primary transition"
                >
                  {translate?.terms_conditions}
                </Link>
              </li>
              <li>
                <a
                  target="_blank"
                  className="text-custom16 text-white font-[500] hover:text-primary transition"
                  href="https://blog.afaqalsyola.com.sa/"
                >
                  المدونة
                </a>
              </li>
              <li>
                <Link
                  to="/questions"
                  className="text-custom16 text-white font-[500] hover:text-primary transition"
                >
                  {translate?.faqs}
                </Link>
              </li>
              <li>
                <Link
                  to="/privacy"
                  className="text-custom16 text-white font-[500] hover:text-primary transition"
                >
                  {translate?.privacyPolicy}
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact Info */}
          <div className="md:w-4/12 flex flex-col gap-4">
            <h2 className="text-custom18 text-white font-semibold">
              {translate?.getInTouch}
            </h2>
            <ul className="flex flex-col gap-2 text-gray-700">
              {settings?.company_email && (
                <li className="flex items-center gap-2">
                  <BiEnvelope color="white" />
                  <a
                    href={`mailto:${settings.company_email}`}
                    className="text-custom16 text-white font-[500] hover:text-primary transition"
                  >
                    {settings.company_email}
                  </a>
                </li>
              )}
              {settings?.company_tel1 && (
                <li className="flex items-center gap-2">
                  <BiPhoneCall color="white" />
                  <a
                    href={`tel:${settings.company_tel1}`}
                    className="text-custom16 text-white font-[500] hover:text-primary transition"
                  >
                    {settings.company_tel1}
                  </a>
                </li>
              )}
            </ul>
            <div className="flex items-center gap-2">
              <Link to={settings?.app_store_link}>
                <SecureImage
                  src={AppStore}
                  alt="App Store"
                  className="w-[100px] h-[40px] object-contain"
                  priority={false}
                />
              </Link>
              <Link to={settings?.play_store_link}>
                <SecureImage
                  src={Googleplay}
                  alt="Google Play"
                  className="w-[100px] h-[40px] object-contain"
                  priority={false}
                />
              </Link>
            </div>
          </div>
        </div>

        <div className="my-6 border-t border-grey-500 border-dashed"></div>

        <div className="text-center text-white text-custom14">
          {translate?.allRightsReserved} {"."} {translate?.copyright} ©{" "}
          {settings?.company_name} {new Date().getFullYear()}.
        </div>

        {/* Modals */}
        {activeModal === "login" && (
          <LoginModal
            isOpen={true}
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
    </footer>
  );
}
