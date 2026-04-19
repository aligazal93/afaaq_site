import React, { useEffect } from "react";
import { MdOutlineWifiOff } from "react-icons/md";
import { useDispatch, useSelector } from "react-redux";
import { getLanguageFiles } from "../slices/AppLanguage";
import { useTranslation } from "react-i18next";

export default function NoInternet() {
  const { items } = useSelector((state) => state.AppLanguage);
  const { t } = useTranslation();

  const dispatch = useDispatch();
  const translate = items?.file_name;

  useEffect(() => {
    dispatch(getLanguageFiles());
  }, [dispatch]);

  const handleRetry = () => {
    window.location.reload();
  };

  return (
    <div className="flex items-center justify-center h-screen bg-gray-100">
      <div className="bg-white rounded-lg shadow-md p-8 flex flex-col items-center gap-6">
        <MdOutlineWifiOff className="text-6xl text-red-500" />
        <h3 className="text-xl font-semibold text-gray-800">
          {translate?.networkRequestFailed}
        </h3>
        <button
          onClick={handleRetry}
          className="bg-primary text-white px-6 py-2 rounded-md hover:bg-primary-dark transition"
        >
          {translate?.tryLater}
        </button>
      </div>
    </div>
  );
}
