import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { getLanguageFiles } from "../../slices/AppLanguage";
import { useTranslation } from "react-i18next";
import axiosApp from "../../utils/AxiosConfig";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { FaTimes } from "react-icons/fa";

export default function MyAd({ product }) {
  const { items } = useSelector((state) => state.AppLanguage);
  const dispatch = useDispatch();
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [showSoldModal, setShowSoldModal] = useState(false);
  const [buyers, setBuyers] = useState([]);
  const [selectedBuyer, setSelectedBuyer] = useState(null);
  const [loading, setLoading] = useState(false);
  const { token } = useSelector((state) => state.auth);
  const [status, setStatus] = useState("");
  const navigate = useNavigate();
  const { t } = useTranslation();
  const translate = items?.file_name;

  useEffect(() => {
    dispatch(getLanguageFiles());
  }, [dispatch]);

  useEffect(() => {
    if (product?.status) setStatus(product.status);
  }, [product]);

  const fetchBuyers = async () => {
    try {
      const res = await axiosApp.get("item-buyer-list", {
        headers: { Authorization: `Bearer ${token}` },
        params: { item_id: product.id },
      });

      if (!res.data.error) {
        setBuyers(res.data.data || []);
      } else {
        toast.error(res.data.message || "حدث خطأ أثناء تحميل المشترين");
      }
    } catch (err) {
      console.error(err);
      toast.error("خطأ في الاتصال بالسيرفر");
    }
  };

  const handleStatusChange = (e) => {
    const value = e.target.value;
    setStatus(value);
    if (value === "sold out") {
      setShowSoldModal(true);
      fetchBuyers();
    }
  };

  const handleUpdate = async (extraData = {}) => {
    if (!status) return toast.error("اختر الحالة أولاً");

    setLoading(true);
    try {
      const body = {
        item_id: product.id,
        status,
        ...extraData,
      };

      const res = await axiosApp.post("update-item-status", body, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (!res.data.error) {
        toast.success("تم تحديث الحالة بنجاح ✅");
        setShowSoldModal(false);
      } else {
        toast.error(res.data.message || "حدث خطأ أثناء التحديث");
      }
    } catch (err) {
      console.error(err);
      toast.error("حدث خطأ في الاتصال بالسيرفر");
    } finally {
      setLoading(false);
    }
  };

  const handleSoldConfirm = () => {
    if (selectedBuyer && selectedBuyer !== "manual") {
      handleUpdate({ sold_to: selectedBuyer });
    } else {
      handleUpdate();
    }
  };

  const handleOverlayClick = () => {
    setShowConfirmModal(false);
    setShowSoldModal(false);
  };

  const deleteAd = async () => {
    try {
      const res = await axiosApp.post(
        "delete-item",
        { item_id: product.id },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      toast.success(res.data.message);
      setTimeout(() => navigate("/"), 1500);
    } catch (err) {
      toast.error(err.response?.data?.message || "حصل خطأ أثناء الحذف");
    }
  };

  return (
    <>
      <div className="p-6 bg-white rounded-xl shadow-md space-y-4">
        <div className="flex gap-4 items-center justify-between">
          <button
            onClick={() => setShowConfirmModal(true)}
            className="bg-red-500 hover:bg-red-600 text-white text-custom14 px-10 py-2 rounded-lg transition"
          >
            {translate?.delete}
          </button>
          <button
            onClick={() => navigate("/create-ad", { state: { product } })}
            className="bg-primary hover:bg-blue-600 text-white px-10 text-custom14 py-2 rounded-lg transition"
          >
            {translate?.edit}
          </button>
        </div>

        <div className="space-y-2">
          <h4 className="font-[500] text-custom12 text-secondary">
            {translate?.changeStatus}
          </h4>
          <select
            value={status}
            onChange={handleStatusChange}
            disabled={loading}
            className="w-full border border-gray-300 text-custom12 mb-[20px] text-secondary rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-400"
          >
            <option value="active">{translate?.active}</option>
            <option value="inactive">{translate?.deactivate}</option>
            <option value="review" disabled>
              {translate?.review}
            </option>
            <option value="permanentRejected" disabled>
              {translate?.permanentRejected}
            </option>
            <option value="expired" disabled>
              {translate?.expired}
            </option>
            <option value="sold out">{translate?.soldOut}</option>
          </select>
          <button
            className="mt-2 w-full bg-primary text-white px-10 text-custom14 py-2 rounded-lg transition"
            onClick={() => handleUpdate()}
            disabled={loading}
          >
            {loading ? translate?.loading : translate?.save}
          </button>
        </div>
      </div>

      {showConfirmModal && (
        <>
          <div
            className={`fixed inset-0 bg-[#000] z-[99999999] z-[99999] transition-opacity duration-300 ${
              showConfirmModal ? "opacity-60 visible" : "opacity-0 invisible"
            }`}
            onClick={handleOverlayClick}
          />

          <div
            className="fixed inset-0 bg-black/70 flex justify-center items-center z-[999999999]"
            onClick={handleOverlayClick}
          >
            <div
              className="bg-white w-[90%] max-w-lg rounded-2xl shadow-xl p-6 relative z-[999999]"
              onClick={(e) => e.stopPropagation()}
            >
              <h4 className="text-lg font-semibold mb-4">
                {translate?.youWantToDeleteThisAd}
              </h4>
              <div className="flex justify-end gap-4">
                <button
                  className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-lg"
                  onClick={deleteAd}
                >
                  {translate?.yes}
                </button>
                <button
                  className="bg-gray-300 hover:bg-gray-400 px-4 py-2 rounded-lg"
                  onClick={() => setShowConfirmModal(false)}
                >
                  {translate?.no}
                </button>
              </div>
            </div>
          </div>
        </>
      )}

      {showSoldModal && (
        <div
          className="fixed inset-0 bg-black/50 flex items-center justify-center z-50"
          onClick={handleOverlayClick}
        >
          <div
            className="bg-white p-6 rounded-xl shadow-lg w-96 max-w-full"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex justify-between items-center mb-4">
              <h1 className="text-xl font-semibold">
                {translate?.whoMadePurchase || "من اشترى هذا المنتج؟"}
              </h1>
              <button
                className="text-gray-500 hover:text-gray-700"
                onClick={() => setShowSoldModal(false)}
              >
                <FaTimes size={20} />
              </button>
            </div>

            {/* Product info */}
            <div className="flex items-center gap-4 mb-4">
              <img
                src={product.image}
                alt=""
                className="w-20 h-20 object-cover rounded-lg"
              />
              <div>
                <h4 className="font-semibold">{product.name}</h4>
                <h5 className="text-gray-600">{product.price} ريال</h5>
              </div>
            </div>

            <p className="mb-2">
              {translate?.selectBuyerFromList ||
                "اختر المشتري من القائمة التالية:"}
            </p>

            <ul className="space-y-2 max-h-64 overflow-y-auto mb-4">
              {buyers.length > 0 ? (
                buyers.map((buyer) => (
                  <li key={buyer.id} className="flex items-center gap-2">
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={selectedBuyer === buyer.id}
                        onChange={() =>
                          setSelectedBuyer(
                            selectedBuyer === buyer.id ? null : buyer.id
                          )
                        }
                        className="w-4 h-4"
                      />
                      <img
                        src={buyer.profile}
                        alt={buyer.name}
                        className="w-8 h-8 rounded-full object-cover"
                      />
                      <span>{buyer.name}</span>
                    </label>
                  </li>
                ))
              ) : (
                <li className="text-gray-500">لا يوجد مشترين بعد</li>
              )}
              <li>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={selectedBuyer === "manual"}
                    onChange={() =>
                      setSelectedBuyer(
                        selectedBuyer === "manual" ? null : "manual"
                      )
                    }
                    className="w-4 h-4"
                  />
                  <span>{translate?.noneOfAbove || "لا أحد مما سبق"}</span>
                </label>
              </li>
            </ul>

            <button
              className="w-full bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded-lg transition disabled:opacity-50"
              onClick={handleSoldConfirm}
              disabled={loading}
            >
              {loading ? translate?.loading : translate?.confirm}
            </button>
          </div>
        </div>
      )}
    </>
  );
}
