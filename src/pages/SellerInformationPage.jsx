import React, { useEffect, useState } from "react";
import MainMenu from "../components/MainMenu";
import logo from "../assets/images/afaaq.png";
import { FaPhone, FaStar } from "react-icons/fa";
import NoData from "../assets/images/noData.png";
import { useTranslation } from "react-i18next";
import { useParams } from "react-router-dom";
import LoadingCard from "../components/LoadingCard";
import axiosApp from "../utils/AxiosConfig";
import { useDispatch, useSelector } from "react-redux";
import { toggleFavorite } from "../slices/Favorite";
import ProductCard from "../components/features/ProductCard";
import NotDataFound from "../components/NoDataFound";

export default function SellerInformationPage() {
  const dispatch = useDispatch();
  const token = useSelector((state) => state.auth.token);
  const [activeTab, setActiveTab] = useState("ads");
  const { t } = useTranslation();
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [averageRating, setAverageRating] = useState(0);
  const [reviewsCount, setReviewsCount] = useState(0);
  const [reviews, setReviews] = useState([]);
  const [loadingReviews, setLoadingReviews] = useState(true);
  const [userSeller, setUserSeller] = useState([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);

  const { id } = useParams();
  const { items } = useSelector((state) => state.AppLanguage);
  const translate = items?.file_name;

  const perPage = 15;

  const getSellerData = async (currentPage = 1, append = false) => {
    try {
      if (currentPage === 1) {
        setLoading(true);
      } else {
        setLoadingMore(true);
      }

      const response = await axiosApp.get("get-item", {
        params: {
          user_id: id,
          page: currentPage,
          per_page: perPage,
        },
      });

      const data = response?.data?.data;
      const items = data?.data || [];

      if (append) {
        setUserSeller((prev) => [...prev, ...items]);
      } else {
        setUserSeller(items);
      }

      const baseUser = items?.[0]?.user || {};
      setAverageRating(baseUser?.average_rating || 0);
      setReviewsCount(baseUser?.reviews_count || 0);
      setReviews(baseUser?.seller_review || []);

      setHasMore(currentPage < (data?.last_page || 1));
    } catch (error) {
      console.error(error);
      if (!append) {
        setUserSeller([]);
        setAverageRating(0);
        setReviewsCount(0);
        setReviews([]);
        setHasMore(false);
      }
    } finally {
      setLoading(false);
      setLoadingMore(false);
      setLoadingReviews(false);
    }
  };

  useEffect(() => {
    setPage(1);
    setUserSeller([]);
    getSellerData(1, false);
  }, [id]);

  const handleLoadMore = () => {
    const nextPage = page + 1;
    setPage(nextPage);
    getSellerData(nextPage, true);
  };

  if (loading) return <LoadingCard />;

  const sellerData = userSeller?.[0]?.user;

  return (
    <>
      <MainMenu />

      <div className="py-8">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
            <div className="md:col-span-3">
              <div className="bg-white rounded-xl shadow p-5 space-y-4">
                <h4 className="flex items-center justify-between text-lg font-semibold">
                  {translate?.seller_info}
                </h4>

                <p className="text-sm text-gray-500">
                  {translate?.memberSince} {sellerData?.created_at?.slice(0, 4)}
                </p>

                <div className="flex flex-col items-center gap-3">
                  <SecureImage
                    src={sellerData?.profile ?? logo}
                    className="w-24 h-24 rounded-full object-cover"
                  />
                  <h3 className="font-semibold">{sellerData?.name}</h3>
                </div>
                {sellerData?.show_personal_details === 0 ? null : (
                  <div className="space-y-2 text-sm text-gray-600">
                    {sellerData?.mobile ? (
                      <p className="flex items-center gap-2">
                        <FaPhone /> {sellerData.mobile}
                      </p>
                    ) : null}
                  </div>
                )}
              </div>
            </div>

            <div className="md:col-span-9">
              <div className="flex gap-6 border-b mb-6">
                <button
                  onClick={() => setActiveTab("ads")}
                  className={`pb-2 font-semibold text-custom14 ${
                    activeTab === "ads"
                      ? "border-b-2 border-primary text-primary"
                      : "text-gray-500"
                  }`}
                >
                  {translate?.adsListing}
                </button>

                <button
                  onClick={() => setActiveTab("reviews")}
                  className={`pb-2 font-semibold text-custom14 ${
                    activeTab === "reviews"
                      ? "border-b-2 border-primary text-primary"
                      : "text-gray-500"
                  }`}
                >
                  {translate?.reviews}
                </button>
              </div>

              {activeTab === "ads" && (
                <>
                  {userSeller.length === 0 ? (
                    <div className="flex flex-col items-center text-center py-16">
                      <SecureImage src={NoData} className="w-40 mb-4" />
                      <h4 className="font-semibold">{t("noAdsFound")}</h4>
                      <p className="text-gray-500">{t("noAdsMessage")}</p>
                    </div>
                  ) : (
                    <>
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                        {userSeller.map((product) => (
                          <ProductCard
                            key={product.id}
                            pic={product.image}
                            price={product.price}
                            name={product.name}
                            updateAt={product.updated_at}
                            city={product.city}
                            state={product.state}
                            productId={product.id}
                            slug={product.slug}
                            onToggleFavorite={() =>
                              dispatch(toggleFavorite(product))
                            }
                          />
                        ))}
                      </div>

                      {hasMore && (
                        <div className="flex justify-center mt-6">
                          <button
                            onClick={handleLoadMore}
                            disabled={loadingMore}
                            className="px-6 py-2 bg-primary text-white rounded-lg hover:bg-primary/80 transition disabled:opacity-50"
                          >
                            {loadingMore
                              ? translate?.loading
                              : translate?.loadMore || "عرض المزيد"}
                          </button>
                        </div>
                      )}
                    </>
                  )}
                </>
              )}

              {activeTab === "reviews" && (
                <>
                  {loadingReviews ? (
                    <LoadingCard />
                  ) : reviews.length === 0 ? (
                    <div className="flex flex-col items-center text-center py-16">
                      <NotDataFound />
                    </div>
                  ) : (
                    <>
                      <div className="bg-white rounded-xl shadow p-6 mb-6 text-center">
                        <h1 className="text-4xl font-bold mb-2">
                          {averageRating}
                        </h1>

                        <div className="flex justify-center gap-1 mb-2">
                          {[...Array(5)].map((_, i) => (
                            <FaStar
                              key={i}
                              className={
                                i < Math.round(averageRating)
                                  ? "text-yellow-400"
                                  : "text-gray-300"
                              }
                            />
                          ))}
                        </div>

                        <h2 className="text-gray-600">
                          {reviewsCount} {translate?.ratings}
                        </h2>
                      </div>

                      <div className="space-y-6">
                        {reviews.map((review, i) => (
                          <div
                            key={i}
                            className="bg-white rounded-xl shadow p-5"
                          >
                            <div className="flex items-center gap-4 mb-3">
                              <SecureImage
                                src={sellerData?.profile ?? logo}
                                className="w-12 h-12 rounded-full"
                              />
                              <div>
                                <h3 className="font-semibold">
                                  {sellerData?.name}
                                </h3>
                                <p className="flex items-center gap-1 text-sm">
                                  <FaStar className="text-yellow-400" />
                                  {review.ratings}
                                </p>
                              </div>
                            </div>

                            <p className="text-gray-600">{review.review}</p>
                          </div>
                        ))}
                      </div>
                    </>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
