import { useState, useEffect } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import SAR from "../../../assets/images/sar.png";
import axiosApp from "../../../utils/AxiosConfig";
import { useSelector } from "react-redux";
import LoadingCard from "../../../components/LoadingCard";
import toast from "react-hot-toast";
import { FaMoneyBill, FaWallet } from "react-icons/fa";

export default function ShippingOffers() {
  const { shipmentId } = useParams();
  const navigate = useNavigate();
  const [selectedCompany, setSelectedCompany] = useState(null);
  const [shippingCompanies, setShippingCompanies] = useState([]);
  const [loading, setLoading] = useState(true);
  const token = useSelector((state) => state.auth.token);
  const [loadingSelect, setLoadingSelect] = useState(false);
  const { items } = useSelector((state) => state.AppLanguage);
  const translate = items?.file_name;
  const location = useLocation();

  const baseTotal = Number(location.state?.total || 0);
  const [finalTotal, setFinalTotal] = useState(baseTotal);

  useEffect(() => {
    const fetchShippingOffers = async () => {
      setLoading(true);
      try {
        const response = await axiosApp.post(
          `shipments/${shipmentId}/offers`,
          {},
          {
            headers: {
              "Content-Type": "multipart/form-data",
              Authorization: `Bearer ${token}`,
              "API-TOKEN": token,
            },
          }
        );

        const resData = response.data;
        if (!resData.error && resData.data?.offers) {
          setShippingCompanies(resData.data.offers);
        }
      } catch (error) {
        console.error("Error fetching shipping offers:", error);
      } finally {
        setLoading(false);
      }
    };

    if (shipmentId) fetchShippingOffers();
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

  if (loading) {
    return (
      <div className="container my-8 text-center text-secondary">
        <LoadingCard />
      </div>
    );
  }

  return (
    <div className="container my-8">
      <div className="col-span-12">
        <h3 className="text-secondary font-[700] text-custom16 my-4">
          عروض شركات الشحن
        </h3>
      </div>

      <div className="col-span-12">
        <div className="overflow-x-auto rounded-xl border border-gray-200">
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
              {shippingCompanies.map((row, index) => {
                const isSelected = selectedCompany === row.id;
                return (
                  <tr
                    key={row.id}
                    onClick={() => {
                      setSelectedCompany(row.id);
                      const newTotal = +(baseTotal + Number(row.price)).toFixed(
                        1
                      );
                      setFinalTotal(newTotal);
                    }}
                    className={`cursor-pointer transition ${
                      index % 2 === 0 ? "bg-white" : "bg-gray-50"
                    }`}
                  >
                    <td className="p-3 text-center">
                      <input
                        type="radio"
                        name="selectedOffer"
                        checked={isSelected}
                        onChange={() => {
                          setSelectedCompany(row.id);
                          const newTotal = +(
                            baseTotal + Number(row.price)
                          ).toFixed(1);
                          setFinalTotal(newTotal);
                        }}
                        className="h-5 w-5 cursor-pointer"
                      />
                    </td>

                    <td className="text-custom12 text-center text-secondary">
                      <div className="flex items-center gap-3 justify-start">
                        <img
                          src={row.company_logo || ""}
                          alt={row.company}
                          className="h-8 w-8 object-contain"
                        />
                        <span className="text-custom12 text-center text-secondary">
                          {row.company}
                        </span>
                      </div>
                    </td>

                    <td className="text-custom12 text-center text-secondary">
                      {row.estimated_days || "—"}
                    </td>

                    <td className="text-custom12 text-center text-secondary">
                      {row.service_type || "—"}
                    </td>

                    <td className="text-custom12 text-center text-secondary">
                      {row.created_at
                        ? new Date(row.created_at).toLocaleString("en-US", {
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
                        {row.price} <img src={SAR} alt="SAR" className="h-4" />
                      </span>
                    </td>
                  </tr>
                );
              })}

              {shippingCompanies.length === 0 && (
                <tr>
                  <td colSpan={6} className="p-4 text-center text-secondary">
                    لا توجد عروض شحن حالياً.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
      <div className="col-span-12">
        <h1 className="flex items-center justify-center mt-6 text-center text-secondary font-[700] text-custom16">
          {translate?.total_hint} :
          <span className="text-primary mx-2 font-[700]">
            {Number(finalTotal).toFixed(1)}
          </span>
        </h1>
      </div>
      <div className="col-span-12">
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
      </div>
    </div>
  );
}
