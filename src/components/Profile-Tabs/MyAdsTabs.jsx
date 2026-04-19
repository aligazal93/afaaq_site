import React, { useEffect, useState } from "react";
import ProductCard from "../../components/features/ProductCard";
import { useTranslation } from "react-i18next";
import { useDispatch, useSelector } from "react-redux";
import { getLanguageFiles } from "../../slices/AppLanguage";
import LoadingCard from "../LoadingCard";
import axiosApp from "../../utils/AxiosConfig";
import { toggleFavorite } from "../../slices/Favorite";
import NotDataFound from "../NoDataFound";

export default function MyAdsTabs() {
  const { t } = useTranslation();
  const { items } = useSelector((state) => state.AppLanguage);
  const { user, token } = useSelector((state) => state.auth);
  const myUserId = user?.id;

  const [loading, setLoading] = useState(true);
  const [userSeller, setUserSeller] = useState([]);
  const [myAds, setMyAds] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [lastPage, setLastPage] = useState(1);

  const dispatch = useDispatch();
  const translate = items?.file_name;

  useEffect(() => {
    dispatch(getLanguageFiles());
  }, [dispatch]);

  const getProductOfCategories = async (page = 1) => {
    setLoading(true);
    try {
      const response = await axiosApp.get("my-items", {
        headers: { Authorization: `Bearer ${token}` },
        params: { user_id: myUserId, page },
      });

      const data = response.data.data;
      setUserSeller(data.data || []);
      setMyAds(data.total || 0);
      setCurrentPage(data.current_page || 1);
      setLastPage(data.last_page || 1);
    } catch (error) {
      console.error("Error fetching products:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (myUserId) {
      getProductOfCategories(currentPage);
    }
  }, [myUserId, currentPage]);

  const handlePageClick = (page) => {
    if (page >= 1 && page <= lastPage) {
      setCurrentPage(page);
    }
  };

  const renderPagination = () => {
    let pages = [];
    for (let i = 1; i <= lastPage; i++) {
      pages.push(
        <button
          key={i}
          className={`px-3 py-1 rounded ${
            i === currentPage ? "bg-primary text-white" : "bg-gray-200"
          }`}
          onClick={() => handlePageClick(i)}
        >
          {i}
        </button>
      );
    }
    return (
      <div className="flex gap-2 justify-center mt-6">
        <button
          className="px-8 text-custom12 py-1 bg-gray-300 rounded"
          onClick={() => handlePageClick(currentPage - 1)}
          disabled={currentPage === 1}
        >
          {translate?.back}
        </button>
        {pages}
        <button
          className="px-8 text-custom12 py-1 bg-gray-300 rounded"
          onClick={() => handlePageClick(currentPage + 1)}
          disabled={currentPage === lastPage}
        >
          {translate?.next}
        </button>
      </div>
    );
  };

  return (
    <div className="w-full px-4 py-6">
      <div className="mb-6">
        <h3 className="text-xl font-bold">
          {translate?.myAds} : {myAds || 0}
        </h3>
      </div>

      {loading && (
        <div className="flex justify-center py-10">
          <LoadingCard />
        </div>
      )}

      {!loading && userSeller.length === 0 && <NotDataFound />}

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
        {userSeller.map((product) => (
          <div key={product.id} className="w-full">
            <ProductCard
              pic={product.image}
              price={product.price}
              name={product.name}
              updateAt={product.updated_at}
              status={product.status}
              city={product.city}
              state={product.state}
              productId={product.id}
              slug={product.slug}
              isLiked={product.is_liked}
              onToggleFavorite={() => dispatch(toggleFavorite(product))}
            />
          </div>
        ))}
      </div>

      {/* Pagination */}
      {!loading && lastPage > 1 && renderPagination()}
    </div>
  );
}
