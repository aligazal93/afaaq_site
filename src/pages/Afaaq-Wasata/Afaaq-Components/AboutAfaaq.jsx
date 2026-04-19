import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import axiosApp from "../../../utils/AxiosConfig";
import { useDispatch, useSelector } from "react-redux";
import { useTranslation } from "react-i18next";
import { getLanguageFiles } from "../../../slices/AppLanguage";

export default function AboutAfaaq() {
  const [aboutUs, setAboutUs] = useState(null);
  const token = useSelector((state) => state.auth.token);
  const { items } = useSelector((state) => state.AppLanguage);
  const currentLang = items?.code;
  const dispatch = useDispatch();
  const translate = items?.file_name;
  const { t } = useTranslation();

  const [imgLoaded, setImgLoaded] = useState(false);

  useEffect(() => {
    dispatch(getLanguageFiles());
  }, [dispatch]);

  const getWasataAboutUs = async () => {
    try {
      const response = await axiosApp.get("order/about-us", {
        headers: {
          Authorization: `Bearer ${token}`,
          "API-TOKEN": token,
        },
      });
      const aboutData = response.data.data[0];
      setAboutUs(aboutData);
    } catch (error) {
      console.error(error);
    }
  };

  useEffect(() => {
    getWasataAboutUs();
  }, []);

  const getTranslatedField = (field) => {
    if (currentLang !== "ar") {
      return aboutUs?.[field];
    }

    const translation = aboutUs?.translations?.[0];
    return translation?.[field] || aboutUs?.[field];
  };

  if (!aboutUs) {
    return (
      <div className="flex items-center justify-center h-64">
        <span className="text-gray-600 animate-pulse">Loading...</span>
      </div>
    );
  }

  return (
    <div className="w-full py-12 bg-white">
      <div className="mx-auto max-w-7xl px-4">
        <div className="grid grid-cols-12 items-center gap-10 ">
          <div className="col-span-12 md:col-span-8">
            <h6 className="mb-3 text-sm font-semibold text-primary">
              {translate?.whoUs}
            </h6>
            <h3 className="mb-4 text-2xl font-bold text-gray-900 md:text-3xl">
              {getTranslatedField("header")?.replace(/<[^>]+>/g, "")}
            </h3>

            <p className="mb-6 leading-relaxed text-gray-600">
              {getTranslatedField("description")?.replace(/<[^>]+>/g, "")}
            </p>

            <Link
              to="/wasata/wasata-request"
              className="inline-block rounded-lg bg-primary px-6 py-3 text-sm font-semibold text-white transition hover:bg-primary/90"
            >
              {translate?.submit_request_now}
            </Link>
          </div>
          <div className="col-span-12 md:col-span-4">
            <div className="flex justify-center md:justify-end">
              <div className="w-full max-w-md overflow-hidden rounded-xl relative">
                {!imgLoaded && (
                  <div className="absolute inset-0 bg-gray-200 animate-pulse flex items-center justify-center">
                    <span className="text-gray-600">Loading...</span>
                  </div>
                )}

                <img
                  src={aboutUs?.image_url}
                  alt=""
                  className={`h-full w-full object-cover transition-opacity duration-500 ${
                    imgLoaded ? "opacity-100" : "opacity-0"
                  }`}
                  onLoad={() => setImgLoaded(true)}
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
