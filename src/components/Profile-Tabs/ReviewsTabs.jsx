import React, { useEffect, useState } from "react";
import logo from "../../assets/images/afaaq.png";
import { FaStar } from "react-icons/fa";
import NoData from "../../assets/images/noData.png";
import LoadingCard from "../../components/LoadingCard";
import { useTranslation } from "react-i18next";
import axiosApp from "../../utils/AxiosConfig";
import { useSelector } from "react-redux";
import { MdInsertComment } from "react-icons/md";
import { Modal, Progress } from "antd";
import toast from "react-hot-toast";

export default function MyReviewsPage() {
  const token = useSelector((state) => state.auth.token);
  const { t } = useTranslation();
  const { items } = useSelector((state) => state.AppLanguage);
  const translate = items?.file_name;

  const [averageRating, setAverageRating] = useState(0);
  const [reviews, setReviews] = useState([]);
  const [reviewsCount, setReviewsCount] = useState(0);
  const [ratingsCount, setRatingsCount] = useState({});
  const [loading, setLoading] = useState(true);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [reportReason, setReportReason] = useState("");
  const [selectedReviewId, setSelectedReviewId] = useState(null);
  const [sendingReport, setSendingReport] = useState(false);

  const showModal = (reviewId) => {
    setSelectedReviewId(reviewId);
    setIsModalOpen(true);
  };

  const handleCancel = () => {
    setIsModalOpen(false);
    setReportReason("");
    setSelectedReviewId(null);
  };

  const handleOk = async () => {
    if (!reportReason.trim()) {
      toast.error("من فضلك اكتب سبب البلاغ");
      return;
    }
    try {
      setSendingReport(true);
      const { data } = await axiosApp.post(
        "add-review-report",
        {
          report_reason: reportReason,
          seller_review_id: selectedReviewId,
        },
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      if (!data.error) {
        toast.success("تم إرسال البلاغ بنجاح ✅");
        handleCancel();
      } else {
        toast.error(data.message || "حدث خطأ أثناء إرسال البلاغ");
      }
    } catch (err) {
      console.error("❌ Error sending report:", err);
      toast.error("حدث خطأ أثناء الاتصال بالخادم");
    } finally {
      setSendingReport(false);
    }
  };

  const getMyReviews = async () => {
    try {
      setLoading(true);
      const response = await axiosApp.get("my-review", {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (!response.data.error) {
        const data = response.data.data;
        const reviewsData = data.ratings.data || [];

        const counts = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
        reviewsData.forEach((r) => {
          const rate = r.ratings;
          if (rate >= 1 && rate <= 5) counts[rate] += 1;
        });

        setAverageRating(data.average_rating || 0);
        setReviews(reviewsData);
        setReviewsCount(data.ratings.total || 0);
        setRatingsCount(counts);
      } else {
        setAverageRating(0);
        setReviews([]);
        setReviewsCount(0);
        setRatingsCount({});
      }
    } catch (error) {
      console.error("❌ Error fetching reviews:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    getMyReviews();
  }, []);

  if (loading) return <LoadingCard />;

  const total = Object.values(ratingsCount).reduce((a, b) => a + b, 0);

  return (
    <div className="max-w-6xl mx-auto px-4 py-10">
      {reviews.length === 0 ? (
        <div className="flex flex-col items-center justify-center text-center">
          <SecureImage src={NoData} alt="" className="w-64 mb-6" />
          <h4 className="text-xl font-semibold mb-2">{t("noReviews")}</h4>
          <p className="text-gray-500">{t("noReviewsMessage")}</p>
        </div>
      ) : (
        <>
          {/* Review Summary */}
          <div className="bg-white shadow-md rounded-xl p-6 mb-10">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-center">
              <div className="text-center">
                <h1 className="text-5xl font-bold mb-3">
                  {averageRating.toFixed(1)}
                </h1>
                <div className="flex justify-center mb-2">
                  {[...Array(5)].map((_, i) => (
                    <FaStar
                      key={i}
                      size={22}
                      color={i < Math.round(averageRating) ? "#FFD700" : "#ddd"}
                    />
                  ))}
                </div>
                <h2 className="text-gray-600 font-semibold">
                  {reviewsCount} {translate?.ratings || "Ratings"}
                </h2>
              </div>

              <div className="md:col-span-2 space-y-3">
                {Object.entries(ratingsCount)
                  .sort((a, b) => b[0] - a[0])
                  .map(([stars, count]) => {
                    const percent = total ? (count / total) * 100 : 0;
                    return (
                      <div key={stars} className="flex items-center gap-4">
                        <div className="flex items-center w-16 gap-1">
                          <FaStar />
                          <span>{stars}</span>
                        </div>
                        <Progress
                          percent={percent}
                          showInfo={false}
                          strokeColor="#FA6E53"
                        />
                        <span className="w-10 text-right font-semibold">
                          {count}
                        </span>
                      </div>
                    );
                  })}
              </div>
            </div>
          </div>

          {/* Reviews List */}
          <div className="space-y-6">
            {reviews.map((review, i) => (
              <div key={i} className="bg-white rounded-xl shadow p-6 space-y-4">
                <div className="flex justify-between items-center">
                  <div className="flex items-center gap-4">
                    <SecureImage
                      src={review.buyer?.profile ?? logo}
                      alt={review.buyer?.name ?? "User"}
                      className="w-14 h-14 rounded-full object-cover"
                    />
                    <div>
                      <h3 className="font-semibold text-lg">
                        {review.buyer?.name ?? "Unknown"}
                      </h3>
                      <div className="flex items-center gap-1 text-yellow-500">
                        <FaStar /> {review.ratings}
                      </div>
                    </div>
                  </div>

                  <button
                    onClick={() => showModal(review.id)}
                    className="text-gray-500 hover:text-red-500 transition"
                  >
                    <MdInsertComment size={22} />
                  </button>
                </div>

                {review.item && (
                  <div className="flex items-center gap-4 bg-gray-50 p-3 rounded-lg">
                    <SecureImage
                      src={review.item?.image ?? logo}
                      alt={review.item?.translated_name}
                      className="w-16 h-16 rounded-lg object-cover"
                    />
                    <h4 className="font-semibold">
                      {review.item?.translated_name}
                    </h4>
                  </div>
                )}

                <hr />
                <p className="text-gray-700 leading-relaxed">{review.review}</p>
              </div>
            ))}
          </div>

          {/* Report Modal */}
          <Modal
            title={translate?.reportReview}
            open={isModalOpen}
            onCancel={handleCancel}
            footer={[
              <button
                key="submit"
                onClick={handleOk}
                disabled={sendingReport}
                className="bg-red-500 text-white px-6 py-2 rounded-lg disabled:opacity-50"
              >
                {sendingReport
                  ? "جاري الإرسال..."
                  : translate?.report || "إرسال"}
              </button>,
            ]}
          >
            <label className="block mb-2 font-medium">
              {translate?.reason || "سبب البلاغ"}
            </label>
            <textarea
              value={reportReason}
              onChange={(e) => setReportReason(e.target.value)}
              placeholder="اكتب هنا..."
              className="w-full border rounded-lg p-3 min-h-[120px] focus:outline-none focus:ring-2 focus:ring-red-400"
            />
          </Modal>
        </>
      )}
    </div>
  );
}
