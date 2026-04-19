import React, { useEffect, useState } from "react";
import Sub1 from "../assets/images/vis-1.png";
import Sub2 from "../assets/images/visa-2.png";
import { FaArrowLeftLong } from "react-icons/fa6";
import { useTranslation } from "react-i18next";
import axiosApp from "../utils/AxiosConfig";
import NotDataFound from "../components/NoDataFound";
import { getLanguageFiles } from "../slices/AppLanguage";
import { useDispatch, useSelector } from "react-redux";
import MainMenu from "../components/MainMenu";
import MainBreadcrumb from "../components/MainBreadcrumb";
import { FaCheck, FaTimes } from "react-icons/fa";
import { Helmet } from "react-helmet-async";

export default function SubscribePage() {
  const dispatch = useDispatch();
  const [selectedPackageId, setSelectedPackageId] = useState(null);
  const [packages, setPackages] = useState([]);
  const { items } = useSelector((state) => state.AppLanguage);
  const { token } = useSelector((state) => state.auth);
  const settings = useSelector((state) => state.settings.items);
  const translate = items?.file_name;
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const handleOverlayClick = () => setIsModalOpen(false);

  useEffect(() => {
    dispatch(getLanguageFiles());
  }, [dispatch]);

  const getAllPackages = async () => {
    try {
      const response = await axiosApp.get("get-package");
      setPackages(response.data.data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    getAllPackages();
  }, []);

  const handlePayment = async (method) => {
    if (!selectedPackageId) return;
    try {
      const response = await axiosApp.post(
        "payment-intent",
        { payment_method: method, package_id: selectedPackageId },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      const resData = response.data;
      if (resData.error) toast.error(resData.message);
      else window.location.href = resData.data.payment_url;
    } catch (error) {
      console.error(error);
      toast.error("حدث خطأ أثناء عملية الدفع");
    }
  };

  if (!loading && packages.length === 0) return <NotDataFound />;

  return (
    <>
      <MainMenu />
      <MainBreadcrumb />

      <div className="SubscribeTab py-10 bg-gray-50">
        <div className="container mx-auto px-4">
          <h3 className="text-custom22 font-semibold mb-6">
            {translate?.adListingPlan}
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {packages.map((pkg) => (
              <div
                key={pkg.id}
                className="bg-white p-6 rounded-lg shadow-md flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center mb-4">
                    <img src={pkg.icon} alt="" className="w-12 h-12 mx-3" />
                    <div>
                      <h4 className="text-lg font-semibold">{pkg.name}</h4>
                      <div className="flex items-center gap-2">
                        <h6 className="text-orange-500 font-bold">
                          {pkg.final_price} ريال
                        </h6>
                        {pkg.discount_in_percentage > 0 && (
                          <p className="line-through text-gray-600">
                            {pkg.price} ريال
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                  <ul className="mb-4 space-y-2">
                    {pkg.features?.length ? (
                      pkg.features.map((feature, idx) => (
                        <li key={idx} className="flex items-center gap-2">
                          <FaCheck className="text-green-500" /> {feature}
                        </li>
                      ))
                    ) : (
                      <>
                        <li className="flex items-center gap-2 text-custom16">
                          <FaCheck className="text-green-500" />
                          {items.code === "ar"
                            ? pkg.translated_description
                            : pkg.description}
                          {pkg.description}
                        </li>
                        <li className="flex items-center gap-2">
                          <FaCheck className="text-green-500 text-custom12" />{" "}
                          {pkg.duration} أيام
                        </li>
                      </>
                    )}
                  </ul>
                </div>
                <button
                  onClick={() => {
                    setSelectedPackageId(pkg.id);
                    setIsModalOpen(true);
                  }}
                  className="mt-auto bg-primary hover:bg-secondary text-white py-2 px-4 rounded flex items-center justify-center gap-2 transition"
                >
                  {translate?.myItem} <FaArrowLeftLong />
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Modal */}
        {isModalOpen && (
          <div
            className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
            onClick={handleOverlayClick}
          >
            <div
              className="bg-white p-6 rounded-lg w-80"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-lg font-semibold">
                  {translate?.paymentMethod}
                </h2>
                <FaTimes
                  className="cursor-pointer"
                  onClick={() => setIsModalOpen(false)}
                />
              </div>
              <hr className="mb-4" />
              <div className="flex flex-col gap-4">
                <button
                  className="flex items-center gap-2 border border-gray-300 rounded px-3 py-2 hover:bg-gray-100"
                  onClick={() => handlePayment("mada")}
                >
                  <img src={Sub1} alt="" className="w-6 h-6" /> الدفع عن طريق
                  مدي
                </button>
                <button
                  className="flex items-center gap-2 border border-gray-300 rounded px-3 py-2 hover:bg-gray-100"
                  onClick={() => handlePayment("creditcard")}
                >
                  <img src={Sub2} alt="" className="w-6 h-6" /> الدفع عن طريق
                  كريديت كارد
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  );
}
