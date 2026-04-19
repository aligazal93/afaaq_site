import React, { Suspense, useEffect, useRef, useState } from "react";
import {
  FaAd,
  FaAngleDown,
  FaAngleUp,
  FaBell,
  FaHome,
  FaMinus,
  FaPlus,
  FaRegHeart,
  FaSignOutAlt,
  FaUserAlt,
} from "react-icons/fa";
import { IoIosArrowDown, IoMdLogOut } from "react-icons/io";
import { LuMapPin } from "react-icons/lu";
import AppLanguage from "./AppLanguage";
import AddAdButton from "../components/features/AddAdButton";
import { HiBars3 } from "react-icons/hi2";
import { FaRegUser } from "react-icons/fa";
import { FiFileText, FiUser } from "react-icons/fi";
import SignUpModal from "../components/features/SignUpModal";

import { useTranslation } from "react-i18next";
import { Link, useLocation, useNavigate } from "react-router-dom";
import mLogo from "../assets/images/logo-icon.png";
import { useDispatch, useSelector } from "react-redux";
import { logout } from "../slices/Auth";
import { getAllSettings } from "../slices/Settings";
import { getLanguageFiles } from "../slices/AppLanguage";
import MainSearch from "./features/MainSearch";
import { CiCirclePlus } from "react-icons/ci";
import Icon from "../assets/images/icon.png";
import { RiMessage2Line, RiMoneyDollarCircleLine } from "react-icons/ri";
import NotificationsTab from "./Profile-Tabs/NotificationsTab";
import { getAllCategories } from "../slices/Categories";
import LoginModal from "./features/LoginModal";
import OtpModal from "./features/OtpModal";

export default function Header() {
  const LocationMap = React.lazy(() =>
    import("../components/features/LocationMap")
  );
  const { token, user } = useSelector((state) => state.auth);
  const { city, country, longitude, latitude } = useSelector(
    (state) => state.location
  );
  const {
    items: categories,
    loading,
    error,
  } = useSelector((state) => state.categories);
  const location = useLocation();
  const [activeTab, setActiveTab] = useState("editProfile");
  const isWasataPage = location.pathname.startsWith("/wasata");
  const settings = useSelector((state) => state.settings.items);
  const [isSideNavOpen, setIsSideNavOpen] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  const [openSub, setOpenSub] = useState(null);
  const toggleSub = (id) => {
    setOpenSub(openSub === id ? null : id);
  };
  const [otpPhone, setOtpPhone] = useState("");
  const [openMain, setOpenMain] = useState(false);
  const [selected, setSelected] = useState("جميع التصنيفات");
  const selectMainRef = useRef(null);
  const [openSide, setOpenSide] = useState(false);
  const selectSideRef = useRef(null);
  const userRef = useRef(null);
  const [isOpen, setIsOpen] = useState(true);
  const [SignUpisOpen, setSignUpisOpen] = useState(false);
  const [activeModal, setActiveModal] = useState(null);
  const [showOtpModal, setShowOtpModal] = useState(false);
  const { t } = useTranslation();
  const [isMapModal, setIsMapModal] = useState(false);
  const dispatch = useDispatch();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const navigate = useNavigate();
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const { items } = useSelector((state) => state.AppLanguage);

  const translate = items?.file_name;

  const handleWasataClick = () => {
    navigate("wasata-orders");
  };
  const handleLogout = () => {
    dispatch(logout());
    setShowConfirmModal(false);
    navigate("/");
  };

  const navigateToWasata = () => {
    navigate("/wasata/wasata-request");
  };
  const navigateToHome = () => {
    navigate("/");
  };
  const navigateToShipment = () => {
    navigate("/shipments");
  };
  useEffect(() => {
    dispatch(getAllSettings());
    dispatch(getLanguageFiles());
  }, [dispatch]);

  const options = [
    { value: 0, label: items?.allCategory },
    ...categories.map((category) => ({
      value: category.id,
      label: items?.code === "ar" ? category.translated_name : category.name,
    })),
  ];

  useEffect(() => {
    function handleClickOutside(e) {
      if (selectMainRef.current && !selectMainRef.current.contains(e.target)) {
        setOpenMain(false);
      }
      if (selectSideRef.current && !selectSideRef.current.contains(e.target)) {
        setOpenSide(false);
      }
      if (userRef.current && !userRef.current.contains(e.target)) {
        setShowDropdown(false);
      }
    }

    document.addEventListener("click", handleClickOutside);
    return () => {
      document.removeEventListener("click", handleClickOutside);
    };
  }, [selectMainRef, selectSideRef, userRef]);

  useEffect(() => {
    dispatch(getAllCategories());
  }, [dispatch]);

  const hasLocation = city && country;

  return (
    <>
      <div className="bg-white py-[10px] px-4 sm:px-4 xl:px-8 border-b border-[##D3D3D3] ">
        <div className="grid grid-cols-12 gap-6">
          <div className="col-span-12 lg:col-span-12 xl:col-span-2">
            <div className="flex items-center justify-between ">
              <Link to="/">
                <div className="w-[180px] h-[80px] flex items-center justify-center">
                  <SecureImage
                    className="max-w-full max-h-full object-contain"
                    src={settings.company_logo}
                    priority={true}
                    alt="logo"
                  />
                </div>
              </Link>
              <span
                className="block lg:inline xl:hidden hidden-xx border border-[#D3D3D3] p-[10px] rounded-lg cursor-pointer"
                onClick={() => setIsSideNavOpen(true)}
              >
                <HiBars3 />
              </span>
            </div>
          </div>
          <div className="col-span-12 lg:col-span-12 xl:col-span-4">
            {!isWasataPage && (
              <MainSearch
                openMain={dropdownOpen}
                setOpenMain={setDropdownOpen}
              />
            )}
          </div>
          <div className="hidden xl:block lg:col-span-12 xl:col-span-6">
            {!isWasataPage && (
              <div className="flex items-center justify-end mt-[18px] gap-[20px] cursor-pointer">
                <div
                  className="flex items-center gap-[6px] cursor-pointer"
                  onClick={() => setIsMapModal(true)}
                >
                  <LuMapPin className="text-custom14 text-primary" />

                  {!(city && country) ? (
                    <span className="text-secondary text-custom12 font-[500]">
                      {translate?.addLocation}
                    </span>
                  ) : (
                    <span className="text-custom10">
                      {country} - {city}
                    </span>
                  )}
                </div>

                {token ? (
                  <div className="flex gap-2 items-center" ref={userRef}>
                    <div className="flex">
                      <SecureImage
                        className="w-[20px] h-[20px] rounded-xl mx-[5px]"
                        src={user?.profile === null ? mLogo : user?.profile}
                      />
                    </div>
                    <div
                      className="flex items-center"
                      onClick={() => setShowDropdown(!showDropdown)}
                    >
                      <h6 className="font-[500] text-custom12 text-secondary">
                        {user?.name === "" ? translate?.username : user?.name}
                      </h6>
                      <IoIosArrowDown size={14} className="mx-2" />
                      {activeTab === "notifications" && <NotificationsTab />}
                      {showDropdown && (
                        <div className="absolute top-[70px] mr-[-70px] w-[200px] bg-white border border-[#D3D3D3] rounded-lg shadow-lg z-[1000]">
                          <ul>
                            <li
                              className="flex items-center p-[10px] gap-2 text-secondary text-custom12 hover:bg-[#F3F4F6] duration-300"
                              onClick={() => {
                                navigate("/profile", {
                                  state: { activeTab: "editProfile" },
                                });
                                setShowDropdown(false);
                              }}
                            >
                              <FaUserAlt size={16} /> {translate?.myProfile}
                            </li>
                            <li
                              className="flex items-center p-[10px] gap-2 text-secondary text-custom12 hover:bg-[#F3F4F6] duration-300"
                              onClick={() => {
                                navigate("/profile", {
                                  state: { activeTab: "notifications" },
                                });
                                setShowDropdown(false);
                              }}
                            >
                              <FaBell size={16} /> {translate?.notifications}
                            </li>
                            <li
                              className="flex items-center p-[10px] gap-2 text-secondary text-custom12 hover:bg-[#F3F4F6] duration-300"
                              onClick={() => {
                                navigate("/profile", {
                                  state: { activeTab: "conversation" },
                                });
                                setShowDropdown(false);
                              }}
                            >
                              <RiMessage2Line /> {translate?.chat}
                            </li>
                            <li className="flex items-center p-[10px] gap-2 text-secondary text-custom12 hover:bg-[#F3F4F6] duration-300">
                              <Link
                                to="/wasata"
                                className="flex items-center gap-2"
                              >
                                <SecureImage
                                  className="w-4 h-4"
                                  src={Icon}
                                  priority={true}
                                  alt=""
                                />
                                آفاق الوساطة
                              </Link>
                            </li>
                            <li
                              className="flex items-center p-[10px] gap-2 text-secondary text-custom12 hover:bg-[#F3F4F6] duration-300"
                              onClick={() => {
                                navigate("/profile", {
                                  state: { activeTab: "subscribe" },
                                });
                                setShowDropdown(false);
                              }}
                            >
                              <RiMoneyDollarCircleLine />{" "}
                              {translate?.subscription}
                            </li>
                            <li
                              className="flex items-center p-[10px] gap-2 text-secondary text-custom12 hover:bg-[#F3F4F6] duration-300"
                              onClick={() => {
                                navigate("/profile", {
                                  state: { activeTab: "ads" },
                                });
                                setShowDropdown(false);
                              }}
                            >
                              <FaAd /> {translate?.myAds}
                            </li>
                            <li
                              className="flex items-center p-[10px] gap-2 text-secondary text-custom12 hover:bg-[#F3F4F6] duration-300"
                              onClick={() => {
                                navigate("/profile", {
                                  state: { activeTab: "favorite" },
                                });
                                setShowDropdown(false);
                              }}
                            >
                              <FaRegHeart /> {translate?.favorites}
                            </li>
                            <li
                              className="flex items-center p-[10px] gap-2 text-secondary text-custom12 hover:bg-[#F3F4F6] duration-300"
                              onClick={() => {
                                navigate("/profile", {
                                  state: { activeTab: "transaction" },
                                });
                                setShowDropdown(false);
                              }}
                            >
                              <FiFileText /> {translate?.myTransaction}
                            </li>
                            <li
                              className="flex items-center p-[10px] gap-2 text-red-900 text-custom12 hover:bg-[#F3F4F6] duration-300"
                              onClick={() => setShowConfirmModal(true)}
                            >
                              <FaSignOutAlt /> {translate?.signOut}
                            </li>
                          </ul>
                        </div>
                      )}
                    </div>
                    {isWasataPage ? (
                      <button
                        className="bg-secondary"
                        onClick={handleWasataClick}
                      >
                        <CiCirclePlus aria-hidden="true" />
                        متابعة الطلبات
                      </button>
                    ) : (
                      <AddAdButton />
                    )}
                    {isWasataPage ? (
                      <button
                        onClick={navigateToHome}
                        className="flex items-center w-[100px] justify-center text-center bg-primary text-white py-[10px] px-0 rounded-lg text-custom12 hover:bg-secondary duration-300"
                      >
                        افاق للاعلان
                      </button>
                    ) : (
                      <button
                        onClick={navigateToWasata}
                        className="flex items-center min-w-[140px] h-[40px] justify-center text-center bg-primary text-white py-[10px] px-2 rounded-lg text-custom12 hover:bg-secondary duration-300"
                        aria-label={
                          translate?.chooseYourSuitableService ||
                          "Choose your suitable service"
                        }
                      >
                        {translate?.chooseYourSuitableService ||
                          "Choose service"}
                      </button>
                    )}
                    {/* <button
                      onClick={navigateToShipment}
                      className="flex items-center justify-center w-[100px] py-[10px] px-0 bg-[#4f54c3] font-[700] gap-2 text-white rounded-lg text-custom12 hover:bg-secondary transition duration-200"
                    >
                      <FaTruck /> افاق للشحن
                    </button> */}
                    <AppLanguage />
                  </div>
                ) : (
                  <>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setActiveModal("login");
                      }}
                      className="flex text-secondary items-center text-custom14 text-center justify-center py-[3px] font-[500] mx-[10px]"
                    >
                      <FiUser className="text-custom16 text-secondary mx-[8px]" />
                      {translate?.signIn}
                    </button>
                    <button
                      onClick={isWasataPage ? navigateToHome : navigateToWasata}
                      className="flex items-center justify-center w-32 p-2 bg-primary text-white rounded-lg text-sm hover:bg-secondary transition duration-200"
                    >
                      {isWasataPage
                        ? "افاق للاعلان"
                        : translate?.chooseYourSuitableService}
                    </button>
                    {/* <button onClick={() => setActiveModal("signup")}> <a> <FiUserPlus /> {t("signup")}  </a> </button> */}
                    <AppLanguage />
                    {/* <button
                      onClick={navigateToShipment}
                      className="flex items-center justify-center w-32 p-2 bg-[#4f54c3] font-[700] gap-2 text-white rounded-lg text-custom14 hover:bg-secondary transition duration-200"
                    >
                      <FaTruck /> افاق للشحن
                    </button> */}
                  </>
                )}
              </div>
            )}

            {isWasataPage && (
              <div
                className="flex gap-2 items-center relative justify-end align-center ml-6 mt-[8px]"
                ref={userRef}
              >
                {isWasataPage ? (
                  <button
                    className="flex items-center  justify-center w-32 p-2 bg-primary text-white rounded-lg text-custom12 font-[700] hover:bg-secondary transition duration-200"
                    onClick={handleWasataClick}
                  >
                    متابعة الطلبات
                  </button>
                ) : (
                  <AddAdButton />
                )}
                <button
                  onClick={isWasataPage ? navigateToHome : navigateToWasata}
                  className="flex items-center justify-center w-32 p-2 bg-primary font-[700] text-white rounded-lg text-custom12 hover:bg-secondary transition duration-200"
                >
                  {isWasataPage
                    ? "افاق للاعلان"
                    : translate?.chooseYourSuitableService}
                </button>
                {/* <button
                  onClick={navigateToShipment}
                  className="flex items-center justify-center w-[100px] py-[10px] px-0 bg-[#4f54c3] font-[700] gap-2 text-white rounded-lg text-custom12 hover:bg-secondary transition duration-200"
                >
                  <FaTruck /> افاق للشحن
                </button> */}
                <AppLanguage />
              </div>
            )}
          </div>
        </div>
      </div>

      <div
        className={`fixed inset-0 bg-[#000] z-40 transition-opacity duration-300 ${
          isSideNavOpen ? "opacity-40 visible" : "opacity-0 invisible"
        }`}
        onClick={() => setIsSideNavOpen(false)}
      ></div>

      <div
        className={`fixed top-0 right-0 h-full w-64 bg-white shadow-lg z-[999999999999] p-[12px]  transform transition-transform duration-300 ${
          isSideNavOpen ? "translate-x-0" : "translate-x-full"
        }`}
      >
        <div className={`sidenav ${isSideNavOpen ? "open" : ""}`}>
          <SecureImage
            className="mb-[10px]"
            src={settings?.company_logo}
            alt="Afaq Al Syola Logo"
            width={120}
            height={60}
          />

          {token ? (
            <div
              className="flex my-2"
              onClick={() => setShowDropdown(!showDropdown)}
            >
              <Link
                className="flex gap-2"
                to="/profile"
                onClick={() => setIsSideNavOpen(false)}
              >
                <FaRegUser size={16} color="#595B6C" />
                <h6 className="text-custom12 font-[500] text-secondary">
                  {user?.name === "" ? translate?.username : user?.name}{" "}
                </h6>
              </Link>
            </div>
          ) : (
            <div>
              <button
                onClick={() => {
                  setActiveModal("login");
                  setIsSideNavOpen(false);
                }}
              >
                <a className="flex items-center gap-2 text-secondary text-custom14">
                  <FiUser /> {translate?.signIn}
                </a>
              </button>
            </div>
          )}

          <div
            className="flex items-center gap-2 text-secondary text-custom14 mb-[10px]"
            onClick={() => {
              setIsMapModal(true);
              setIsSideNavOpen(false);
            }}
          >
            <LuMapPin />
            {!country && !city && !longitude && !latitude ? (
              <span> {translate?.addLocation} </span>
            ) : (
              <span>
                {country} - {city}{" "}
              </span>
            )}
          </div>

          <AppLanguage className="w-full" />

          <hr />
          <Link
            to="/"
            className="flex items-center gap-1 pb-[2px] pt-[10px] px-2 font-[500] text-custom14 hover:text-primary"
          >
            <FaHome className="text-primary" />
            {items.code === "ar" ? "الرئيسية" : "Home"}
          </Link>
          <div className="my-[10px]">
            <button
              className="flex justify-between items-center w-full bg-gray-100 hover:bg-gray-200 text-gray-800 font-medium px-4 py-2 rounded-md transition-colors"
              onClick={() => setIsOpen(!isOpen)}
            >
              <span>{translate?.category}</span>
              {isOpen ? <FaAngleUp /> : <FaAngleDown />}
            </button>

            <div
              className={`overflow-hidden transition-all duration-300 ${
                isOpen ? "max-h-[2000px] mt-2" : "max-h-0"
              }`}
            >
              {categories.map((category) => (
                <div key={category.id} className="space-y-1">
                  <div className="flex justify-between items-center px-4 py-2 bg-gray-50 rounded-md hover:bg-gray-100">
                    <Link
                      to={`/categories/${category.id}`}
                      onClick={() => setIsSideNavOpen(false)}
                      className="text-gray-700 font-[500] text-custom14"
                    >
                      {items.code === "ar"
                        ? category.translated_name
                        : category.name}
                    </Link>

                    {category.subcategories?.length > 0 && (
                      <button
                        className="text-gray-500 hover:text-gray-700"
                        onClick={() => toggleSub(category.id)}
                        aria-label={
                          openSub === category.id
                            ? "Collapse category"
                            : "Expand category"
                        }
                        aria-expanded={openSub === category.id}
                      >
                        {openSub === category.id ? <FaMinus /> : <FaPlus />}
                      </button>
                    )}
                  </div>

                  {openSub === category.id &&
                    category.subcategories?.length > 0 && (
                      <div className="ml-4 mt-1 space-y-1">
                        {category.subcategories.map((sub) => (
                          <div key={sub.id}>
                            <Link
                              to={`/categories/${sub.id}`}
                              onClick={() => setIsSideNavOpen(false)}
                              className="block px-4 text-custom12 py-1 text-gray-600 hover:bg-gray-100 rounded-md"
                            >
                              {items.code === "ar"
                                ? sub.translated_name
                                : sub.name}
                            </Link>

                            {sub.subcategories?.length > 0 && (
                              <div className="ml-4 mt-1 space-y-1">
                                {sub.subcategories.map((deep) => (
                                  <Link
                                    key={deep.id}
                                    to={`/categories/${deep.id}`}
                                    onClick={() => setIsSideNavOpen(false)}
                                    className="block px-4 py-1 text-gray-500 hover:bg-gray-100 rounded-md"
                                  >
                                    {items.code === "ar"
                                      ? deep.translated_name
                                      : deep.name}
                                  </Link>
                                ))}
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                </div>
              ))}
            </div>
          </div>
          <hr />

          {token && <AddAdButton />}

          {token ? (
            <button
              className="logout"
              onClick={() => {
                setShowConfirmModal(true);
                setIsSideNavOpen(false);
              }}
            >
              {translate?.logout || "Logout"}
            </button>
          ) : null}
        </div>
      </div>

      <div>
        {isSideNavOpen && <div onClick={() => setIsSideNavOpen(false)}></div>}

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

        {activeModal === "signup" && (
          <SignUpModal
            isOpen={true}
            onClose={() => setActiveModal(null)}
            onSwitchToLogin={() => setActiveModal("login")}
          />
        )}

        <Suspense fallback={null}>
          {isMapModal && (
            <LocationMap isOpen={true} onClose={() => setIsMapModal(false)} />
          )}
        </Suspense>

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
        {showConfirmModal && (
          <>
            <div
              className={`fixed inset-0 bg-[#000] z-[99999999] transition-opacity duration-300 ${
                isOpen ? "opacity-60 visible" : "opacity-0 invisible"
              }`}
              onClick={() => setShowConfirmModal(false)}
            />

            <div
              className="fixed inset-0 bg-black/70 flex justify-center items-center z-[999999999]"
              onClick={() => setShowConfirmModal(false)}
            >
              <div
                className="bg-white w-[90%] max-w-lg rounded-2xl shadow-xl p-6 relative z-[999999]"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="flex flex-col items-center gap-4">
                  <IoMdLogOut className="text-red-500 text-5xl" />
                  <p className="text-center text-custom16 font-medium text-gray-800">
                    {translate?.logoutConfirmation}
                  </p>
                </div>

                <div className="flex justify-center gap-4 mt-6">
                  <button
                    onClick={handleLogout}
                    className="bg-red-500 text-white px-6 py-2 rounded-lg font-semibold hover:bg-red-600 transition"
                    aria-label="Confirm logout"
                  >
                    {translate?.yes || "Yes"}
                  </button>

                  <button
                    onClick={() => setShowConfirmModal(false)}
                    className="bg-gray-200 text-gray-700 px-6 py-2 rounded-lg font-semibold hover:bg-gray-300 transition"
                    aria-label="Cancel logout"
                  >
                    {translate?.no || "No"}
                  </button>
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </>
  );
}
