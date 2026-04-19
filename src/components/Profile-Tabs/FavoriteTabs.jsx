import React, { useEffect, useState } from "react";
import ProductCard from "../../components/features/ProductCard";
import { useTranslation } from "react-i18next";
import { useDispatch, useSelector } from "react-redux";
import { getLanguageFiles } from "../../slices/AppLanguage";
import { getFavoritesList, toggleFavorite } from "../../slices/Favorite";
import NotDataFound from "../NoDataFound";

export default function FavoriteTabs() {
  const { t } = useTranslation();
  const { items } = useSelector((state) => state.AppLanguage);
  const { token } = useSelector((state) => state.auth);
  const { list } = useSelector((state) => state.favorite);

  const [loading, setLoading] = useState(true);

  const dispatch = useDispatch();
  const translate = items?.file_name;

  const handleAddToFavorite = async (product) => {
    try {
      setLoading(true);
      await dispatch(toggleFavorite(product));
    } catch (error) {
      console.error("فشل في إضافة المنتج إلى المفضلة:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    dispatch(getLanguageFiles());
    dispatch(getFavoritesList());
  }, [dispatch]);

  return (
    <div className="w-full px-4 py-6">
      {/* ✅ Header */}
      <div className="mb-6">
        <h3 className="text-custom18 my-4 font-[700] text-secondary">
          {translate?.myFavorites}
        </h3>
      </div>

      {/* ✅ No Data */}
      {list.length === 0 && !loading && <NotDataFound />}

      {/* ✅ Products Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
        {list.map((product) => (
          <div key={product.id} className="w-full">
            <ProductCard
              pic={product.image}
              price={product.price}
              name={product.name}
              updateAt={product.updated_at}
              city={product.city}
              state={product.state}
              productId={product.id}
              slug={product.slug}
              isLiked={product.is_liked}
              onToggleFavorite={() => handleAddToFavorite(product)}
            />
          </div>
        ))}
      </div>
    </div>
  );
}
