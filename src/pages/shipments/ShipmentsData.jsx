import React, { useEffect, useState } from "react";
import searchIcon from "../../assets/images/search.png";
import { useSelector } from "react-redux";
import axiosApp from "../../utils/AxiosConfig";
import LoadingCard from "../../components/LoadingCard";

export default function ShipmentsData() {
  const [shipments, setShipments] = useState([]);
  const { items } = useSelector((state) => state.AppLanguage);
  const translate = items?.file_name;
  const token = useSelector((state) => state.auth.token);
  const [loading, setLoading] = useState(false);

  const getAllShipments = async () => {
    setLoading(true);
    try {
      const response = await axiosApp.get("shipments", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      const shipmentsData = response.data.data.data;
      setShipments(shipmentsData);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    getAllShipments();
  }, []);

  const formatDate = (date) => {
    if (!date) return "-";

    return new Date(date).toLocaleDateString("ar-EG", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  const statusConfig = {
    pending: {
      text: translate?.pending,
      class: "text-yellow-700",
    },
    failed: {
      text: translate?.rejected,
      class: "text-red-700",
    },
    approved: {
      text: translate?.approved,
      class: "text-green-700",
    },
  };

  if (loading) return <LoadingCard />;

  return (
    <>
      <h2 className="text-custom20 mb-[10px] font-[700] text-secondary mt-[10px] mx-6">
        الشحنات
      </h2>
      {/* <form className="flex items-center border border-[#CED4DA] rounded-[4px] mr-4 ml-4">
        <input
          type="text"
          placeholder="ابحث برقم الطلب أو معلومات العميل, ثم انقر إدخال"
          className="w-full p-[12px] text-custom12 outline-none"
        />
        <button className="bg-primary rounded-[4px] p-[12px] mx-2 text-white">
          <img src={searchIcon} alt="" />
        </button>
      </form> */}
      <div className="p-4 ">
        <div className="w-full overflow-x-auto">
          <table className="w-full border border-gray-200 rounded-lg overflow-hidden">
            <thead className="bg-gray-100">
              <tr className="text-center">
                <th className="p-3 text-righttext-custom14 text-[#495057] font-bold">
                  #
                </th>

                <th className="p-3 text-center text-custom12 text-[#495057] font-bold">
                  تاريخ الطلب
                </th>
                <th className="p-3 text-center text-custom12 text-[#495057] font-bold">
                  شركة الشحن
                </th>

                <th className="p-3 text-center text-custom12 text-[#495057] font-bold">
                  تكلفة الشحن
                </th>
                <th className="p-3 text-center text-custom12 text-[#495057] font-bold">
                  طريقة الدفع
                </th>
                <th className="p-3 text-center text-custom12 text-[#495057] font-bold">
                  الحالة
                </th>
                {/* <th className="p-3 text-center text-custom12 w-[240px] text-[#495057] font-bold">
                الإجراءات
              </th> */}
              </tr>
            </thead>

            <tbody className="divide-y">
              {shipments.map((shipment) => (
                <tr key={shipment.id} className="odd:bg-white even:bg-gray-50">
                  <td className="p-3 text-custom12 text-center text-[#495057]">
                    {shipment.id}
                  </td>

                  <td className="p-3 text-custom12 text-center text-[#495057]">
                    {formatDate(shipment.created_at)}
                  </td>

                  <td className="flex items-center justify-center gap-4 p-3 text-custom12 text-center text-[#495057]">
                    <img
                      src={shipment.selected_offer.company_logo || "-"}
                      className="w-[30px]"
                    />{" "}
                    {shipment.selected_offer.company || "-"}
                  </td>

                  <td className="p-3 text-custom12 text-center text-[#495057]">
                    {shipment.total_amount || "-"}
                  </td>

                  <td className="p-3 text-custom12 text-center text-[#495057]">
                    {shipment.payment_method || "-"}
                  </td>

                  <td
                    className={`p-3 text-custom12 text-center text-[#495057] ${
                      statusConfig[shipment.status]?.class || ""
                    }`}
                  >
                    <span
                      className={`px-2 py-1 rounded-full text-custom14 font-[700] ${
                        statusConfig[shipment.status]?.class ||
                        "bg-gray-200 text-gray-500"
                      }`}
                    >
                      {statusConfig[shipment.status]?.text || "-"}
                    </span>
                  </td>

                  {/* <td className="p-3 text-custom12 text-center text-[#495057]">
                  عرض
                </td> */}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
