import React from "react";
import { useTranslation } from "react-i18next";
import Lottie from "lottie-react";
import noDataFound from "../assets/lottie/noData.json";
import { useSelector } from "react-redux";

export default function NotDataFound() {
  const { t } = useTranslation();
  const { items } = useSelector((state) => state.AppLanguage);
  const translate = items?.file_name;
  return (
    <div className="notFoundPage py-4 bg-white flex justify-center items-center">
      <div className="text-center">
        <div className="w-32 mx-auto mb-2">
          <Lottie
            animationData={noDataFound}
            className="rounded-[150px]"
            loop={true}
          />
        </div>
        <h4 className="text-custom18 font-[700] text-primary">
          {translate?.noDataFound}
        </h4>
      </div>
    </div>
  );
}
