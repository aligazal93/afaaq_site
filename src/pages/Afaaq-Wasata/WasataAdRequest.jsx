import React, { useEffect } from "react";

import WasataRequestForm from "./Afaaq-Components/WasataRequestForm";
import BankAccount from "./Afaaq-Components/BankAccount";
import WasataAdRequestForm from "./Afaaq-Components/WasataAdTRequestForm";
import { useDispatch, useSelector } from "react-redux";
import { useTranslation } from "react-i18next";
import { getLanguageFiles } from "../../slices/AppLanguage";
import { tr } from "framer-motion/client";
import { useLocation } from "react-router-dom";
import MainBreadcrumb from "../../components/MainBreadcrumb";
import NotDataFound from "../../components/NoDataFound";
import ExplainationServ from "./Afaaq-Components/ExplainationServ";

export default function WasataAdRequest() {
  const { items } = useSelector((state) => state.AppLanguage);
  const location = useLocation();
  const fromUrl = location.state?.from;
  const productId = location.state?.productId;
  const dispatch = useDispatch();
  const translate = items?.file_name;
  const { t } = useTranslation();

  useEffect(() => {
    dispatch(getLanguageFiles());
  }, [dispatch]);

  useEffect(() => {
    if (fromUrl) {
    }
  }, [fromUrl]);

  useEffect(() => {
    if (productId) {
    }
  }, [productId]);

  const adData = location.state?.adData;

  // if (!adData) {
  //   return (
  //     <div className="text-center mt-10 text-red-500">
  //       <NotDataFound />
  //     </div>
  //   );
  // }
  return (
    <>
      <MainBreadcrumb />
      <div className="WasataRequest">
        <div className="container mx-auto px-4">
          <div className="flex flex-col gap-6">
            <div>
              <h3 className="text-custom22 text-secondary mt-[20px] font-[700]">
                {translate?.ad_service_title}
              </h3>
            </div>

            <div className="w-full">
              <WasataAdRequestForm
                fromUrl={fromUrl}
                productId={productId}
                adData={adData}
              />
            </div>

            <div className="w-full">
              <BankAccount />
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
