import React, { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { BsInfoCircle } from "react-icons/bs";
import { FaTimes } from "react-icons/fa";
import { useDispatch, useSelector } from "react-redux";
import axiosApp from "../../utils/AxiosConfig";
import toast from "react-hot-toast";

export default function ProblemAd({ product }) {
  const { t } = useTranslation();
  const { items } = useSelector((state) => state.AppLanguage);
  const translate = items?.file_name;
  const token = useSelector((state) => state.auth.token);
  const user = useSelector((state) => state.auth.user);

  const [showModal, setShowModal] = useState(false);
  const [reasons, setReasons] = useState([]);
  const [selectedReason, setSelectedReason] = useState(null);
  const [reported, setReported] = useState(false);
  const [loadingReasons, setLoadingReasons] = useState(false);
  const [customReason, setCustomReason] = useState("");

  // ---------- حمايات أساسية (مهمة جدًا) ----------
  if (!token) return null;
  if (!product || !user) return null;
  if (product?.is_already_reported || reported) return null;
  if (product?.user?.id === user?.id) return null;
  // ---------------------------------------------

  const fetchReasons = async () => {
    setLoadingReasons(true);
    try {
      const response = await axiosApp.get("get-report-reasons");

      if (!response.data.error) {
        let data = response.data.data.data || [];
        data.push({ id: "other", reason: translate?.other });
        setReasons(data);
      } else {
        toast.error(response.data.message);
      }
    } catch {
      toast.error("حدث خطأ أثناء جلب الأسباب");
    } finally {
      setLoadingReasons(false);
    }
  };

  const handleReport = async () => {
    if (!selectedReason) return toast.error("من فضلك اختر سبب البلاغ");

    if (selectedReason === "other" && !customReason.trim())
      return toast.error(translate?.pleaseProvideReason);

    const body =
      selectedReason !== "other"
        ? { item_id: product.id, report_reason_id: selectedReason }
        : { item_id: product.id, other_message: customReason };

    try {
      const response = await axiosApp.post("add-reports", body, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (!response.data.error) {
        toast.success(response.data.message);
        setReported(true);
      } else {
        toast.error(response.data.message);
      }

      setShowModal(false);
      setSelectedReason(null);
      setCustomReason("");
    } catch {
      toast.error("حدث خطأ أثناء إرسال البلاغ");
    }
  };

  useEffect(() => {
    if (showModal) fetchReasons();
  }, [showModal]);

  return (
    <div className="w-full p-4 bg-white shadow rounded-lg border border-gray-100">
      <div className="flex items-center gap-2 text-gray-700">
        <BsInfoCircle className="text-xl" />
        <h4 className="font-[700] text-custom14 text-gray-800">
          {translate?.reportItmLabel}
        </h4>
      </div>

      <hr className="my-3 border-gray-200" />

      <div className="flex items-center justify-between">
        <button
          onClick={() => setShowModal(true)}
          className="px-4 py-2 text-secondary text-custom12 font-[500] rounded-md"
        >
          {translate?.reportAd}
        </button>
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-[999999999]">
          <div className="bg-white w-[90%] max-w-lg rounded-lg shadow-lg p-5 relative">
            <h4 className="text-xl font-bold mb-4 flex justify-between items-center">
              {translate?.report}

              <button
                className="text-gray-600 hover:text-red-600 transition"
                onClick={() => setShowModal(false)}
              >
                <FaTimes className="text-xl" />
              </button>
            </h4>

            <div className="max-h-60 overflow-y-auto space-y-2 mb-4">
              {loadingReasons ? (
                <p className="text-gray-500">{t("loading")}...</p>
              ) : reasons.length > 0 ? (
                reasons.map((r) => (
                  <div
                    key={r.id}
                    className={`p-3 border rounded-md cursor-pointer hover:bg-gray-100 transition ${
                      selectedReason === r.id
                        ? "border-blue-600 bg-blue-50"
                        : "border-gray-300"
                    }`}
                    onClick={() => setSelectedReason(r.id)}
                  >
                    {r.reason}
                  </div>
                ))
              ) : (
                <p className="text-gray-500">{t("noReasonsFound")}</p>
              )}
            </div>

            {selectedReason === "other" && (
              <div className="mb-4">
                <label className="text-gray-700 block mb-1">
                  {translate?.reason}
                </label>
                <textarea
                  className="w-full border border-gray-300 rounded-md p-2 focus:border-blue-500 focus:ring-blue-300"
                  rows={3}
                  value={customReason}
                  onChange={(e) => setCustomReason(e.target.value)}
                  placeholder={translate?.writereason}
                ></textarea>
              </div>
            )}

            <div className="flex justify-end gap-3">
              <button
                onClick={() => setShowModal(false)}
                className="px-4 py-2 border border-gray-300 rounded-md hover:bg-gray-100 transition"
              >
                {translate?.cancel}
              </button>

              <button
                onClick={handleReport}
                className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 transition"
              >
                {translate?.report}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
