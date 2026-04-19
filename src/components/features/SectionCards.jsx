import React, { useEffect, useState } from "react";
import ProductCard from "./ProductCard";
import { t } from "i18next";
import LoadingCard from "../LoadingCard";
import axiosApp from "../../utils/AxiosConfig";
import NotFoundPage from "../../pages/NotFoundPage";
import NotDataFound from "../NoDataFound";
import { useSelector } from "react-redux";

export default function SectionCards({ headTitle, products, categoryId }) {
  const [allProducts, setAllProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const { city, country, longitude, latitude } = useSelector(
    (state) => state.location,
  );

  const getAllProducts = async () => {
    try {
      const params = { category_id: categoryId, sort_by: "new-to-old" };
      if (
        latitude &&
        latitude !== "null" &&
        longitude &&
        longitude !== "null"
      ) {
        params.latitude = latitude;
        params.longitude = longitude;
        params.radius = 100;
      }
      const response = await axiosApp.get("get-item", { params });
      setAllProducts(response.data.data.data);
      setLoading(false);
    } catch (error) {
      setLoading(false);
    }
  };

  useEffect(() => {
    getAllProducts();
  }, [categoryId, latitude, longitude, city, country]);

  if (loading) return <LoadingCard />;

  return (
    <div className="BestCarSection">
      <div className="container-fluid">
        <div className="row">
          <div className="col-md-12 col-sm-12 col-xs-12">
            <div className="headBar">
              <h3>
                {" "}
                {headTitle} <a href=""> {t("viewAll")} </a>{" "}
              </h3>
            </div>
          </div>

          {allProducts.length === 0 ? (
            <NotDataFound />
          ) : (
            (headTitle === t("allAds")
              ? allProducts
              : allProducts.slice(0, 4)
            ).map((product, index) => (
              <div className="col-md-3 col-sm-6 col-xs-6" key={index}>
                <ProductCard
                  pic={product.image}
                  price={product.price}
                  name={product.name}
                  updateAt={product.updated_at}
                  city={product.city}
                  state={product.state}
                  productId={product.id}
                  slug={product.slug}
                />
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
