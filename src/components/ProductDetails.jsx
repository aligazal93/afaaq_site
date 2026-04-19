import React, { useEffect, useState } from "react";
import MainMenu from "./MainMenu";
import ProductLightBox from "./ProductDetails/ProductLightBox";
import VipDetails from "./ProductDetails/VipDetails";
import Details from "./ProductDetails/Details";
import AdInformation from "./ProductDetails/AdInformation";
import AdUserDetails from "./ProductDetails/AdUserDetails";
import ProblemAd from "./ProductDetails/ProblemAd";
import SimilarProducts from "./SimilarProducts";
import axiosApp from "../utils/AxiosConfig";
import { useParams } from "react-router-dom";
import LoadingCard from "./LoadingCard";
import { useDispatch, useSelector } from "react-redux";
import { getLanguageFiles } from "../slices/AppLanguage";
import AdMapLocation from "./ProductDetails/AdMapLocation";
import MyAd from "./ProductDetails/MyAd";
import MainBreadcrumb from "./MainBreadcrumb";
import AdNumber from "./ProductDetails/AdNumber";
import { Helmet } from "react-helmet-async";
import DescriptionBox from "./ProductDetails/DescriptionBox";
import ProductSchemaUniversal from "./features/ProductSchemaUniversal";
import NotDataFound from "./NoDataFound";

export default function ProductDetails() {
  const { slug } = useParams();
  const [productDetails, setProductDetails] = useState(null);
  const [loading, setLoading] = useState(true);
  const { items } = useSelector((state) => state.AppLanguage);
  const settings = useSelector((state) => state.settings.items);
  const { token, user } = useSelector((state) => state.auth);
  const dispatch = useDispatch();
  const translate = items?.file_name;

  useEffect(() => {
    dispatch(getLanguageFiles());
  }, [dispatch]);

  const getProductDetails = async () => {
    try {
      setLoading(true);

      const response = await axiosApp.get("get-item", { params: { slug } });
      const productData = response?.data?.data?.data || [];

      let finalProductData = productData;

      if (token && user) {
        const myItemsResponse = await axiosApp.get("my-items", {
          headers: { Authorization: `Bearer ${token}` },
        });

        const myItems = myItemsResponse?.data?.data?.data || [];

        const myItem = myItems.find((item) => item.slug === slug);

        if (myItem) {
          finalProductData = [myItem];
        }
      }

      setProductDetails(finalProductData);
    } catch (error) {
      console.error("Error fetching product details:", error);
      setProductDetails([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    getProductDetails();
  }, [slug]);

  if (loading) return <LoadingCard />;

  const product = productDetails?.[0];

  if (!product)
    return (
      <div className="py-[100px]">
        <NotDataFound />
      </div>
    );

  return (
    <>
      <Helmet>
        <title>{product?.name}</title>

        <meta name="description" content={product?.description} />
        <meta property="og:title" content={product?.name} />
        <meta property="og:description" content={product?.description} />
        <meta property="og:image" content={product?.image} />
        <meta
          property="og:url"
          content={`https://www.afaqalsyola.com.sa/product/${product?.slug}`}
        />
        <meta property="og:type" content="product" />

        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={product?.name} />
        <meta name="twitter:description" content={product?.description} />
        <meta name="twitter:image" content={product?.image} />
      </Helmet>

      <MainMenu />

      <MainBreadcrumb
        productName={product?.name}
        categoryName={product?.category?.translated_name}
        categoryId={product?.category?.id}
      />

      <div className="py-6">
        <div className="container mx-auto px-4">
          <div className="flex flex-col lg:flex-row gap-6">
            <div className="w-full lg:w-2/3 flex flex-col gap-6">
              <ProductLightBox product={product} />
              <Details product={product} />
            </div>

            <div className="w-full lg:w-1/3 flex flex-col gap-6">
              <AdNumber product={product} />
              <DescriptionBox product={product} />
              <ProblemAd product={product} />
              <AdInformation product={product} />

              {token ? (
                user?.id === product?.user?.id ? (
                  <MyAd product={product} />
                ) : (
                  <AdUserDetails product={product} />
                )
              ) : (
                <AdUserDetails product={product?.user} />
              )}

              <AdMapLocation product={product} />
            </div>
          </div>

          <div className="mt-8">
            <SimilarProducts categoryId={product?.category?.id} />
          </div>
        </div>
      </div>
      <ProductSchemaUniversal product={product} />
    </>
  );
}
