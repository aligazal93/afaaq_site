import React, { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { useSelector } from "react-redux";
import axiosApp from "../../utils/AxiosConfig";
import NotDataFound from "../NoDataFound";

export default function TransactionTabs() {
  const { t } = useTranslation();
  const [transaction, setTransaction] = useState([]);
  const { token } = useSelector((state) => state.auth);
  const [loading, setLoading] = useState(true);
  const { items } = useSelector((state) => state.AppLanguage);
  const translate = items?.file_name;

  const getAllTransiction = async () => {
    try {
      const response = await axiosApp.get("payment-transactions", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      setTransaction(response.data.data.data);
      setLoading(false);
    } catch (error) {
      setLoading(false);
    }
  };

  useEffect(() => {
    getAllTransiction();
  }, []);

  if (!loading && transaction.length === 0) {
    return <NotDataFound />;
  }

  return (
    <div className="w-full px-4 py-6">
      <div className="overflow-x-auto bg-white rounded-xl shadow-md">
        <table className="w-full min-w-[800px] border-collapse">
          <thead>
            <tr className="bg-gray-100 text-gray-700 text-sm">
              <th className="p-3 text-start">{translate?.id}</th>
              <th className="p-3 text-start">{translate?.paymentMethod}</th>
              <th className="p-3 text-start">{translate?.transactionId}</th>
              <th className="p-3 text-start">{translate?.date}</th>
              <th className="p-3 text-start">{translate?.price}</th>
              <th className="p-3 text-start">{translate?.status}</th>
            </tr>
          </thead>

          <tbody>
            {transaction.map((item) => (
              <tr
                key={item.id}
                className="border-b last:border-none text-gray-700 text-sm hover:bg-gray-50 transition"
              >
                <td className="p-3">{item.id}</td>
                <td className="p-3">{item.payment_gateway}</td>
                <td className="p-3">{item.order_id || " - "}</td>
                <td className="p-3">
                  {new Date(item.created_at).toLocaleDateString("en-US", {
                    year: "numeric",
                    month: "long",
                    day: "numeric",
                  })}
                </td>
                <td className="p-3 font-semibold">{item.amount} ريال</td>
                <td className="p-3">
                  <span
                    className={`px-8 py-1 rounded-full text-xs font-[500] text-custom14
                      ${
                        item.payment_status === "paid"
                          ? "bg-green-100 text-green-700"
                          : item.payment_status === "pending"
                          ? "bg-yellow-100 text-yellow-700"
                          : "bg-red-100 text-red-700"
                      }
                    `}
                  >
                    {item.payment_status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
