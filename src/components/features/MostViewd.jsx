import React, { useEffect, useState } from "react";
import MainMenu from "../MainMenu";
import ProductCard from "./ProductCard";
import axiosApp from "../../utils/AxiosConfig";
import LoadingCard from "../LoadingCard";
import NotDataFound from "../NoDataFound";
import { useDispatch } from "react-redux";
import { toggleFavorite } from "../../slices/Favorite";
import MainBreadcrumb from "../MainBreadcrumb";
import { useTranslation } from "react-i18next";

export default function MostViewd() {
  const dispatch = useDispatch();
  const [products, setProducts] = useState([]);
   const { t } = useTranslation();
  const [loading, setLoading] = useState(true);
  const savedLanguage = localStorage.getItem("appLanguage") || "ar";

  const getMostViewed = async () => {
    try {
      setLoading(true);
      const response = await axiosApp.get(
        "get-item",
        { featured_section_slug: "most-viewd" },
        {
          headers: {
            "Content-Language": savedLanguage,
          },
        }
      );
      setProducts(response.data.data.data || []);
    } catch (error) {
      console.error("Error fetching most viewed items:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    getMostViewed();
  }, []);

  if (loading) return <LoadingCard />;

  return (
    <>
      <MainMenu />
      <MainBreadcrumb />
      <div className="FeaturedSectionProducts">
        <div className="container">
          <div className="row">
            <div className="col-md-12 col-sm-12 col-xs-12">
              <h3 className="headBar"> {t("mostViewed")}  </h3>
            </div>

            {products.length === 0 ? (
              <NotDataFound />
            ) : (
              products.map((product) => (
                <div
                  className="col-md-3 col-sm-6 col-xs-12"
                  key={`most-viewed-${product.id}`}
                >
                  <ProductCard
                    pic={product.image}
                    price={product.price}
                    name={product.name}
                    updateAt={product.updated_at}
                    city={product.city}
                    state={product.state}
                    productId={product.id}
                    slug={product.slug}
                    isFeatured={product.is_feature}
                    onToggleFavorite={() => dispatch(toggleFavorite(product))}
                  />
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </>
  );
}
