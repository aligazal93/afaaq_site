import React, { useEffect, useState } from "react";
import { FaCheck, FaTimes } from "react-icons/fa";
import { useTranslation } from "react-i18next";
import { useDispatch, useSelector } from "react-redux";
import { getLanguageFiles } from "../../slices/AppLanguage";
import { FaArrowLeftLong } from "react-icons/fa6";
import toast from "react-hot-toast";
import NotDataFound from "../NoDataFound";
import axiosApp from "../../utils/AxiosConfig";
import Sub1 from "../../assets/images/sub1.png";
import Sub2 from "../../assets/images/sub2.png";

export default function SubscribeTab() {
  const { t } = useTranslation();
  const [selectedPackageId, setSelectedPackageId] = useState(null);
  const [packages, setPackages] = useState([]);
  const { items } = useSelector((state) => state.AppLanguage);
  const { token } = useSelector((state) => state.auth);
  const dispatch = useDispatch();
  const translate = items?.file_name;
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const handleOverlayClick = () => setIsModalOpen(false);

  useEffect(() => {
    dispatch(getLanguageFiles());
  }, [dispatch]);

  const getAllPackages = async () => {
    try {
      const response = await axiosApp.get("get-auth-package", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setPackages(response.data.data || []);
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
      if (resData.error) {
        toast.error(resData.message);
      } else {
        window.location.href = resData.data.payment_url;
      }
    } catch {
      toast.error("حدث خطأ أثناء عملية الدفع");
    }
  };

  if (!loading && packages.length === 0) {
    return <NotDataFound />;
  }

  const advertisementPackages = packages.filter(
    (pkg) => pkg.type === "advertisement"
  );

  const itemListingPackages = packages.filter(
    (pkg) => pkg.type === "item_listing"
  );

  return (
    <div className="w-full py-8">
      {itemListingPackages.length > 0 && (
        <div>
          <h3 className="text-xl font-bold mb-6">{translate?.adListingPlan}</h3>

          <div className="grid md:grid-cols-3 sm:grid-cols-2 gap-6">
            {itemListingPackages.map((packageItem) => (
              <div
                key={packageItem.id}
                className="border rounded-xl shadow p-4 hover:scale-[1.02] transition mb-4"
              >
                <div className="flex items-center gap-3 mb-4">
                  <SecureImage src={packageItem.icon} alt="" className="w-14" />
                  <div>
                    <h4 className="font-bold">
                      {items.code === "ar"
                        ? packageItem.translated_name
                        : packageItem.name}
                    </h4>
                    <div className="flex items-center gap-2">
                      <h6 className="text-green-600 font-bold">
                        {packageItem.final_price} ريال
                      </h6>
                      {packageItem.discount_in_percentage !== 0 && (
                        <p className="line-through text-gray-600">
                          {packageItem.price} ريال
                        </p>
                      )}
                    </div>
                  </div>
                </div>

                <ul className="space-y-2 text-sm mb-4">
                  {packageItem.features?.length > 0 ? (
                    packageItem.features.map((feature, idx) => (
                      <li key={idx} className="flex items-center gap-2">
                        <FaCheck className="text-green-600" /> {feature}
                      </li>
                    ))
                  ) : (
                    <>
                      <li className="flex items-center gap-2">
                        {items.code === "ar"
                          ? packageItem.description
                          : packageItem.translated_description}
                      </li>
                      <li className="flex items-center gap-2">
                        <FaCheck className="text-green-600" />
                        {translate?.number_of_days} {packageItem.duration}
                      </li>
                      <li className="flex items-center gap-2">
                        <FaCheck className="text-green-600" />
                        {packageItem.item_limit === "unlimited"
                          ? translate?.number_of_ads
                          : translate?.number_of_ads}
                        {" : "}
                        {packageItem.item_limit === "unlimited"
                          ? translate?.unlimited
                          : packageItem.item_limit}
                      </li>
                    </>
                  )}
                </ul>

                <button
                  onClick={() => {
                    setSelectedPackageId(packageItem.id);
                    setIsModalOpen(true);
                  }}
                  className="w-full py-2 rounded-lg bg-primary text-white flex justify-center items-center gap-2 hover:opacity-90"
                >
                  {translate?.choosePlan} <FaArrowLeftLong />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      <hr />

      {advertisementPackages.length > 0 && (
        <div className="mb-12">
          <h3 className="text-xl font-bold mb-6 mt-8">
            {translate?.featuredAdPlan}
          </h3>

          <div className="grid md:grid-cols-3 sm:grid-cols-2 gap-6">
            {advertisementPackages.map((packageItem) => (
              <div
                key={packageItem.id}
                className="border rounded-xl shadow p-4 hover:scale-[1.02] transition"
              >
                <div className="flex items-center gap-3 mb-4">
                  <SecureImage src={packageItem.icon} alt="" className="w-14" />

                  <div>
                    <h4 className="font-bold">
                      {items.code === "ar"
                        ? packageItem.translated_name
                        : packageItem.name}
                    </h4>
                    <div className="flex items-center gap-2">
                      <h6 className="text-green-600 font-bold">
                        {packageItem.final_price} ريال
                      </h6>
                      {packageItem.discount_in_percentage !== 0 && (
                        <p className="line-through text-gray-600">
                          {packageItem.price} ريال
                        </p>
                      )}
                    </div>
                  </div>
                </div>

                <ul className="space-y-2 text-sm mb-4">
                  {packageItem.features?.length > 0 ? (
                    packageItem.features.map((feature, idx) => (
                      <li key={idx} className="flex items-center gap-2">
                        <FaCheck className="text-green-600" /> {feature}
                      </li>
                    ))
                  ) : (
                    <>
                      <li className="flex items-center gap-2">
                        {items.code === "ar"
                          ? packageItem.description
                          : packageItem.translated_description}
                      </li>
                      <li className="flex items-center gap-2">
                        <FaCheck className="text-green-600" />
                        {packageItem.item_limit === "unlimited"
                          ? translate?.unlimited
                          : ""}
                        {translate?.adListing}
                      </li>
                      <li className="flex items-center gap-2">
                        <FaCheck className="text-green-600" />
                        {packageItem.duration} أيام
                      </li>
                      <li className="flex items-center gap-2">
                        <FaCheck className="text-green-600" />
                        {packageItem.description}
                      </li>
                    </>
                  )}
                </ul>

                <button
                  onClick={() => {
                    setSelectedPackageId(packageItem.id);
                    setIsModalOpen(true);
                  }}
                  className="w-full py-2 rounded-lg bg-primary text-white flex justify-center items-center gap-2 hover:opacity-90"
                >
                  {translate?.choosePlan}
                  <FaArrowLeftLong />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
      {isModalOpen && (
        <div
          className={`fixed inset-0 bg-[#000] z-[99999999] flex items-center justify-center transition-opacity duration-300 ${
            isModalOpen ? "opacity-90 visible" : "opacity-0 invisible"
          }`}
          onClick={handleOverlayClick}
        >
          <div
            className="bg-white w-[90%] max-w-lg rounded-2xl shadow-xl p-6 relative z-[999999]"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 className="flex justify-between items-center text-lg font-bold mb-4">
              {translate?.paymentMethod}
              <FaTimes
                className="cursor-pointer"
                onClick={() => setIsModalOpen(false)}
              />
            </h2>

            <div className="space-y-4">
              <button
                onClick={() => handlePayment("mada")}
                className="w-full border rounded-lg p-3 flex items-center gap-3 hover:bg-gray-100"
              >
                {/* <SecureImage src={Sub1} alt="" className="w-10" /> */}
                {translate?.paymentWith}
              </button>

              <button
                onClick={() => handlePayment("creditcard")}
                className="w-full border rounded-lg p-3 flex items-center gap-3 hover:bg-gray-100"
              >
                {/* <SecureImage src={Sub2} alt="" className="w-10" /> */}
                {translate?.paymentWith} كريديت كارد
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
