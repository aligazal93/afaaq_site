import React, { useEffect, useRef, useState, useCallback } from "react";
import { Link } from "react-router-dom";
import Icon from "../../assets/images/afaq-q.png";
import { FaArrowLeft, FaSearch } from "react-icons/fa";
import { useDispatch, useSelector } from "react-redux";
import axiosApp from "../../utils/AxiosConfig";
import NotDataFound from "../../components/NoDataFound";
import LoadingCard from "../../components/LoadingCard";
import { useTranslation } from "react-i18next";
import { getLanguageFiles } from "../../slices/AppLanguage";
import MainBreadcrumb from "../../components/MainBreadcrumb";

export default function WasataOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [lastPage, setLastPage] = useState(1);
  const observerRef = useRef(null);
  const { items } = useSelector((state) => state.AppLanguage);
  const translate = items?.file_name;

  const token = useSelector((state) => state.auth.token);
  const { t } = useTranslation();
  const dispatch = useDispatch();

  const getStatusClass = (status) => {
    switch (status) {
      case "pending":
        return "bg-yellow-100 text-yellow-800 px-2 py-1 rounded";
      case "accepted":
        return "bg-blue-100 text-blue-800 px-2 py-1 rounded";
      case "partial complete":
        return "bg-purple-100 text-purple-800 px-2 py-1 rounded";
      case "multiple complete":
        return "bg-indigo-100 text-indigo-800 px-2 py-1 rounded";
      case "completed":
        return "bg-green-100 text-green-800 px-2 py-1 rounded";
      case "return":
        return "bg-orange-100 text-orange-800 px-2 py-1 rounded";
      case "canceled":
        return "bg-red-100 text-red-800 px-2 py-1 rounded";
      default:
        return "bg-gray-100 text-gray-800 px-2 py-1 rounded";
    }
  };

  const filteredOrders = orders.filter((order) =>
    order.order_number.toString().includes(searchTerm)
  );

  useEffect(() => {
    dispatch(getLanguageFiles());
  }, [dispatch]);

  const getWasataOrders = useCallback(
    async (page = 1, append = false) => {
      try {
        if (append) setLoadingMore(true);
        else setLoading(true);

        const response = await axiosApp.get(`order/my-orders?page=${page}`, {
          headers: { Authorization: `Bearer ${token}`, "API-TOKEN": token },
        });

        const resData = response.data.data;
        const newOrders = resData.data;

        setLastPage(resData.last_page);

        if (append) setOrders((prev) => [...prev, ...newOrders]);
        else setOrders(newOrders);

        setCurrentPage(resData.current_page);
      } catch (err) {
        console.error("Error fetching orders:", err);
      } finally {
        setLoading(false);
        setLoadingMore(false);
      }
    },
    [token]
  );

  useEffect(() => {
    getWasataOrders(1);
  }, [getWasataOrders]);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        const target = entries[0];
        if (target.isIntersecting && !loadingMore && currentPage < lastPage) {
          getWasataOrders(currentPage + 1, true);
        }
      },
      { threshold: 0.5 }
    );

    const current = observerRef.current;
    if (current) observer.observe(current);

    return () => {
      if (current) observer.unobserve(current);
    };
  }, [currentPage, lastPage, loadingMore, getWasataOrders]);

  if (loading && orders.length === 0) return <LoadingCard />;

  return (
    <>
      <MainBreadcrumb />
      <div className="container mx-auto p-4">
        {/* Search Box */}
        <div className="mb-4 w-full flex justify-center">
          <div className="relative w-full ">
            <input
              type="text"
              placeholder={translate?.search_in_orders || "ابحث برقم الطلب"}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full text-custom12 border border-gray-300 rounded px-4 py-2 pr-10 focus:outline-none focus:ring-2 focus:ring-primary"
            />
            <FaSearch className="absolute top-1/2 right-3 -translate-y-1/2 text-gray-600" />
          </div>
        </div>

        <div className="overflow-x-auto bg-white rounded shadow">
          <table className="w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-start text-xs font-medium text-gray-500 uppercase tracking-wider">
                  {translate?.orders}
                </th>
                <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                  نوع الطلب
                </th>
                <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                  {translate?.status}
                </th>
                <th className="px-6 py-3"></th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredOrders.length === 0 ? (
                <tr>
                  <td colSpan={3}>
                    <NotDataFound />
                  </td>
                </tr>
              ) : (
                filteredOrders.map((order) => (
                  <tr key={order.order_number}>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center gap-3">
                        <img
                          src={Icon}
                          alt=""
                          className="w-5 h-5 object-fill rounded"
                        />
                        <div>
                          <Link
                            className="text-primary font-medium text-custom14"
                            to={`/wasata/order-details/${order.chat_rooms[0]?.id}`}
                          >
                            {translate?.request_number} {order.order_number}
                          </Link>
                          <p className="text-gray-600 text-custom12">
                            {new Date(order.created_at).toLocaleDateString(
                              "en-US",
                              {
                                year: "numeric",
                                month: "long",
                                day: "numeric",
                              }
                            )}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-center">
                      {order.item_id === null ? (
                        <span className="inline-block px-3 py-1 text-custom12 font-semibold text-green-800 bg-green-100 rounded-full border border-green-300">
                          {translate?.brokerage}
                        </span>
                      ) : (
                        <span className="inline-block px-3 py-1 text-custom12 font-semibold text-blue-800 bg-blue-100 rounded-full border border-blue-300">
                          {translate?.commercial_brokerage}
                        </span>
                      )}
                    </td>

                    <td className="px-6 py-4 text-center text-custom12">
                      <span className={getStatusClass(order.status)}>
                        {items.code === "ar"
                          ? order.translate_status
                          : order.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <Link
                        to={`/wasata/order-details/${order.chat_rooms[0]?.id}`}
                        className="text-primary text-custom14 flex items-center gap-1 font-medium"
                      >
                        {translate?.details} <FaArrowLeft />
                      </Link>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Observer div for infinite scroll */}
        <div ref={observerRef} className="h-24 mt-10"></div>

        {/* Loading more */}
        {loadingMore && (
          <div className="flex justify-center py-4">
            <LoadingCard />
          </div>
        )}
      </div>
    </>
  );
}
