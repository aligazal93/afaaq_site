import React, { useEffect, useState } from "react";
import ProductCard from "../components/features/ProductCard";
import { useDispatch, useSelector } from "react-redux";
import { getLanguageFiles } from "../slices/AppLanguage";
import axiosApp from "../utils/AxiosConfig";
import { toggleFavorite } from "../slices/Favorite";

export default function SimilarProducts({ categoryId }) {
  const { items } = useSelector((state) => state.AppLanguage);
  const [similarProducts, setSimilarProducts] = useState([]);
  const dispatch = useDispatch();

  const translate = items?.file_name;

  const handleAddToFavorite = async (product) => {
    try {
      await dispatch(toggleFavorite(product));
    } catch (error) {
      console.error("فشل في إضافة المنتج إلى المفضلة:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    dispatch(getLanguageFiles());
  }, [dispatch]);

  const getSimilarProducts = async () => {
    try {
      const response = await axiosApp.get("get-item", {
        params: {
          category_id: categoryId,
        },
      });
      setSimilarProducts(response.data.data.data);
    } catch (error) {
      console.error(error);
    }
  };

  useEffect(() => {
    getSimilarProducts();
  }, [categoryId]);

  return (
    <div className="similar-products py-6">
      <div className="container mx-auto">
        <div className="mb-6">
          <h3 className="text-xl font-semibold text-gray-800">
            {translate?.relatedAds}
          </h3>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {similarProducts.slice(0, 4).map((product, index) => (
            <ProductCard
              key={product.id || index}
              pic={product.image}
              price={product.price}
              name={product.name}
              updateAt={product.updated_at}
              city={product.city}
              state={product.state}
              productId={product.id}
              slug={product.slug}
              onToggleFavorite={() => handleAddToFavorite(product)}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
