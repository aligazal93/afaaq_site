import React, { useEffect, useState } from "react";
import axiosApp from "../../../utils/AxiosConfig";
import Ship from "../../../assets/images/ship-1.png";
import SAR from "../../../assets/images/sar.png";
import { useSelector } from "react-redux";
import LoadingCard from "../../../components/LoadingCard";
import MainMenuSkeleton from "../../../components/loading/MainMenuLoading";
import toast from "react-hot-toast";

export default function ShippingCompany({ shipmentId }) {
  const [shippingOffers, setShippingOffers] = useState([]);
  const [selectedCompany, setSelectedCompany] = useState(null);
  const [loading, setLoading] = useState(false);
  const token = useSelector((state) => state.auth.token);
  const [errorMessage, setErrorMessage] = useState("");
  const [loadingSelect, setLoadingSelect] = useState(false);
  const { items } = useSelector((state) => state.AppLanguage);
  const translate = items?.file_name;

  useEffect(() => {
    if (!shipmentId) return;

    const fetchOffers = async () => {
      setLoading(true);
      try {
        const res = await axiosApp.post(
          `shipments/${shipmentId}/offers`,
          {},
          {
            headers: {
              Authorization: `Bearer ${token}`,
              "API-TOKEN": token,
            },
          }
        );
        setShippingOffers(res.data.data?.offers || []);
        if (res.data.error === true) {
          setErrorMessage(res.data.message || "حدث خطأ ما");
        }
      } catch (err) {
        console.error("Error fetching shipping offers:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchOffers();
  }, [shipmentId]);

  const handleSelectOffer = async () => {
    if (!selectedCompany) {
      toast.error("الرجاء اختيار عرض أولاً");
      return;
    }

    setLoadingSelect(true);
    const formData = new FormData();
    formData.append("offer_id", selectedCompany);

    try {
      const response = await axiosApp.post(
        `shipments/${shipmentId}/select-offer`,
        formData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "API-TOKEN": token,
          },
        }
      );

      const resData = response.data;

      if (resData.error) {
        toast.error(resData.message || "حدث خطأ أثناء اختيار العرض");
      } else {
        toast.success(resData.message || "تم اختيار العرض بنجاح!");

        if (resData.data?.payment_url) {
          window.location.href = resData.data.payment_url;
        } else {
          navigate("/wasata/wasata-orders");
        }
      }
    } catch (err) {
      console.error(err);
      toast.error("فشل اختيار العرض. تحقق من الاتصال بالسيرفر.");
    } finally {
      setLoadingSelect(false);
    }
  };

  return (
    <div className="overflow-x-auto rounded-xl border border-gray-200">
      <h1 className="py-4 px-6 font-[700] text-custom16">
        عروض شركات الشحن للشحنة: {shipmentId || "..."}
      </h1>

      {errorMessage && (
        <div className="mx-6 mb-4 rounded-lg bg-red-50 border border-red-200 text-red-600 px-4 py-3 text-sm">
          {errorMessage}
        </div>
      )}

      {loading ? (
        <MainMenuSkeleton />
      ) : (
        <>
          <table className="min-w-full text-sm text-right">
            <thead className="bg-gray-100 text-gray-700">
              <tr>
                <th className="p-3 w-12"></th>
                <th className="p-2 text-secondary text-custom14">شركة الشحن</th>
                <th className="p-2 text-secondary text-center text-custom14">
                  المدة المتوقعه
                </th>
                <th className="p-2 text-secondary text-center text-custom14">
                  نوع الشحنة
                </th>
                <th className="p-2 text-secondary text-center text-custom14">
                  تم انشاء العرض في
                </th>
                <th className="p-2 text-secondary text-center text-custom14">
                  سعر شركة الشحن
                </th>
              </tr>
            </thead>

            <tbody>
              {shippingOffers.length === 0 ? (
                <tr>
                  <td colSpan={6} className="p-4 text-center text-secondary">
                    لا توجد عروض متاحة حالياً
                  </td>
                </tr>
              ) : (
                shippingOffers.map((offer, index) => {
                  const isSelected = selectedCompany === offer.id;
                  return (
                    <tr
                      key={offer.id}
                      onClick={() => setSelectedCompany(offer.id)}
                      className={`cursor-pointer transition ${
                        index % 2 === 0 ? "bg-white" : "bg-gray-50"
                      }`}
                    >
                      {/* Selection */}
                      <td className="p-3 text-center">
                        <div
                          className={`h-[20px] w-[20px] rounded border-2 flex items-center justify-center ${
                            isSelected ? "bg-primary" : "border-gray-400"
                          }`}
                        >
                          {isSelected && (
                            <svg
                              className="w-4 h-4 text-white"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="3"
                              viewBox="0 0 24 24"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                d="M5 13l4 4L19 7"
                              />
                            </svg>
                          )}
                        </div>
                      </td>

                      {/* Company with logo */}
                      <td className="text-custom12 text-center text-secondary">
                        <div className="flex items-center gap-3 justify-start">
                          <img
                            src={offer.company_logo || ""}
                            alt={offer.company}
                            className="h-8 w-8 object-contain"
                          />
                          <span className="text-custom12 text-center text-secondary">
                            {offer.company}
                          </span>
                        </div>
                      </td>

                      <td className="text-custom12 text-center text-secondary">
                        {offer.estimated_days}
                      </td>
                      <td className="text-custom12 text-center text-secondary">
                        {offer.service_type || "—"}
                      </td>
                      <td className="text-custom12 text-center text-secondary">
                        {offer.created_at
                          ? new Date(offer.created_at).toLocaleString("en-US", {
                              year: "numeric",
                              month: "2-digit",
                              day: "2-digit",
                              hour: "2-digit",
                              minute: "2-digit",
                            })
                          : "—"}
                      </td>
                      <td className="text-custom12 text-center text-secondary">
                        <span className="flex items-center justify-center gap-2">
                          {offer.price}{" "}
                          <img src={SAR} alt="SAR" className="h-4" />
                        </span>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
          {selectedCompany ? (
            <button
              onClick={handleSelectOffer}
              disabled={loadingSelect}
              className={`block mx-auto p-2 w-[180px] my-4 bg-primary text-custom14 font-[700] text-white rounded-md ${
                loadingSelect ? "opacity-60 cursor-not-allowed" : ""
              }`}
            >
              {loadingSelect ? translate?.loading : translate?.confirmPayment}
            </button>
          ) : (
            <p className="text-center text-custom14 font-[700] my-6 text-primary">
              يرجى اختيار عرض شحن.
            </p>
          )}
        </>
      )}
    </div>
  );
}
