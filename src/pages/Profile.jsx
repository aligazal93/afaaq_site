import React, { useEffect, useState } from "react";
import MainMenu from "../components/MainMenu";
import { FaAd, FaBell, FaRegHeart, FaUserAlt } from "react-icons/fa";
import { RiMessage2Line, RiMoneyDollarCircleLine } from "react-icons/ri";
import { FiFileText } from "react-icons/fi";
import { BiMessageEdit } from "react-icons/bi";
import { FaRegTrashCan } from "react-icons/fa6";
import EditProfileTab from "../components/Profile-Tabs/EditProfile";
import NotificationsTab from "../components/Profile-Tabs/NotificationsTab";
import ConversationTabs from "../components/Profile-Tabs/ConversationTabs";
import SubscribeTab from "../components/Profile-Tabs/SubscribeTab";
import MyAdsTabs from "../components/Profile-Tabs/MyAdsTabs";
import FavoriteTabs from "../components/Profile-Tabs/FavoriteTabs";
import TransactionTabs from "../components/Profile-Tabs/TransactionTabs";
import ReviewsTabs from "../components/Profile-Tabs/ReviewsTabs";
import { useTranslation } from "react-i18next";
import { useDispatch, useSelector } from "react-redux";
import { getLanguageFiles } from "../slices/AppLanguage";
import { useLocation, useNavigate } from "react-router-dom";
import { IoIosInformationCircleOutline } from "react-icons/io";
import { logout } from "../slices/Auth";
import axiosApp from "../utils/AxiosConfig";
import toast from "react-hot-toast";
import MainBreadcrumb from "../components/MainBreadcrumb";
import { Helmet } from "react-helmet-async";

export default function Profile() {
  const location = useLocation();
  const { t } = useTranslation();
  const { items } = useSelector((state) => state.AppLanguage);
  const { token } = useSelector((state) => state.auth);
  const [activeTab, setActiveTab] = useState("editProfile");
  const navigate = useNavigate();
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const dispatch = useDispatch();
  const settings = useSelector((state) => state.settings.items);

  const translate = items?.file_name;

  useEffect(() => {
    dispatch(getLanguageFiles());
  }, [dispatch]);

  useEffect(() => {
    if (location.state?.activeTab) {
      setActiveTab(location.state.activeTab);
    }
  }, [location.state]);

  const handleOverlayClick = () => {
    setShowConfirmModal(false);
  };

  const deleteAccount = async () => {
    try {
      const response = await axiosApp.delete("delete-user", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (response.data.error === false) {
        toast.success(response.data.message);
        setTimeout(() => {
          dispatch(logout());
          setShowConfirmModal(false);
          navigate("/");
        }, 2000);
      } else {
        toast.error(response.data.message || "فشل حذف الحساب ❌");
      }
    } catch (error) {
      if (error.response?.data?.message) {
        toast.error(error.response.data.message);
      } else {
        toast.error("حصل خطأ غير متوقع ❌");
      }
    }
  };

  return (
    <>
      <Helmet>
        <title>
          {(settings?.company_name ?? "") +
            " | " +
            (translate?.myProfile ?? "")}
        </title>
        <meta name="description" content={`تعرف على ${settings.site_name}`} />
        <link rel="icon" type="image/png" href={settings.favicon_icon} />
      </Helmet>
      <MainMenu />
      <MainBreadcrumb />

      <div className="min-h-screen bg-gray-100 py-6">
        <div className="max-w-7xl mx-auto px-4">
          <div className="mb-6">
            <h3 className="text-custom16 font-[700] text-secondary">
              {translate?.myProfile}
            </h3>
          </div>

          <div className="bg-white rounded-lg shadow-md p-4">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
              <div className="md:col-span-2 pl-6 border-l border-gray-200 py-6">
                <ul className="space-y-4">
                  {[
                    ["editProfile", <FaUserAlt />, translate?.myProfile],
                    ["notifications", <FaBell />, translate?.notifications],
                    ["conversation", <RiMessage2Line />, translate?.chat],
                    [
                      "subscribe",
                      <RiMoneyDollarCircleLine />,
                      translate?.subscription,
                    ],
                    ["ads", <FaAd />, translate?.myAds],
                    ["favorite", <FaRegHeart />, translate?.favorites],
                    ["transaction", <FiFileText />, translate?.transaction],
                    ["reviews", <BiMessageEdit />, translate?.reviews],
                  ].map(([key, icon, label]) => (
                    <li
                      key={key}
                      onClick={() => setActiveTab(key)}
                      className={`flex items-center gap-2 p-3 text-custom12 rounded-lg cursor-pointer transition
                        ${
                          activeTab === key
                            ? "bg-primary text-white"
                            : "bg-gray-100 hover:bg-gray-200"
                        }`}
                    >
                      {icon}
                      {label}
                    </li>
                  ))}

                  <li
                    onClick={() => setShowConfirmModal(true)}
                    className="flex items-center gap-2 p-3 text-custom12 rounded-lg cursor-pointer bg-red-100 text-red-600 hover:bg-red-200"
                  >
                    <FaRegTrashCan />
                    {translate?.deleteAccount}
                  </li>
                </ul>
              </div>

              {/* Tabs Content */}
              <div className="md:col-span-10">
                {activeTab === "editProfile" && <EditProfileTab />}
                {activeTab === "notifications" && <NotificationsTab />}
                {activeTab === "conversation" && <ConversationTabs />}
                {activeTab === "subscribe" && <SubscribeTab />}
                {activeTab === "ads" && <MyAdsTabs />}
                {activeTab === "favorite" && <FavoriteTabs />}
                {activeTab === "transaction" && <TransactionTabs />}
                {activeTab === "reviews" && <ReviewsTabs />}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Delete Modal */}
      {showConfirmModal && (
        <div
          onClick={handleOverlayClick}
          className={`fixed inset-0 bg-[#000] z-[99999999]  transition-opacity duration-300 ${
            showConfirmModal ? "opacity-60 visible" : "opacity-0 invisible"
          }`}
        >
          <div
            className="fixed inset-0 bg-black/70 flex justify-center items-center z-[999999999]"
            onClick={handleOverlayClick}
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="bg-white rounded-xl p-6 w-full max-w-md text-center"
            >
              <IoIosInformationCircleOutline className="text-4xl text-red-500 mx-auto mb-3" />
              <h4 className="text-lg font-bold mb-4">هل أنت متأكد؟</h4>

              <ul className="text-sm text-secondary mb-4 space-y-1">
                <li>سيتم حذف تاريخ إعلاناتك ومعاملاتك</li>
                <li>لا يمكن استرداد تفاصيل الحساب</li>
                <li>سيتم إلغاء الاشتراكات</li>
                <li>سيتم فقدان التفضيلات والرسائل المحفوظة</li>
              </ul>

              <div className="flex justify-center gap-4">
                <button
                  onClick={deleteAccount}
                  className="px-5 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
                >
                  {translate?.yes}
                </button>
                <button
                  onClick={() => setShowConfirmModal(false)}
                  className="px-5 py-2 bg-gray-300 rounded-lg hover:bg-gray-400"
                >
                  {translate?.no}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
