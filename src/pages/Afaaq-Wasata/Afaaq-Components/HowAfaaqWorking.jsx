import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import axiosApp from "../../../utils/AxiosConfig";
import { getLanguageFiles } from "../../../slices/AppLanguage";
import { useTranslation } from "react-i18next";

export default function HowAfaaqWorking() {
  const [howServices, setHowServices] = useState(null);
  const token = useSelector((state) => state.auth.token);
  const { items } = useSelector((state) => state.AppLanguage);
  const dispatch = useDispatch();
  const translate = items?.file_name;
  const { t } = useTranslation();

  useEffect(() => {
    dispatch(getLanguageFiles());
  }, [dispatch]);

  const getHowWorkingServices = async () => {
    try {
      const response = await axiosApp.get("order/services", {
        headers: {
          Authorization: `Bearer ${token}`,
          "API-TOKEN": token,
        },
      });
      const servicesData = response.data.data.data;
      setHowServices(servicesData);
    } catch (error) {
      console.error(error);
    }
  };

  const getTranslatedValue = (item, field) => {
    if (items?.code !== "ar") {
      return item?.[field];
    }
    return item?.translations?.[0]?.[field] || item?.[field];
  };

  useEffect(() => {
    getHowWorkingServices();
  }, []);

  return (
    <div className="w-full bg-white py-14">
      <div className="mx-auto max-w-7xl px-4">
        {/* Title */}
        <div className="mb-12 text-center">
          <h4 className="mb-3 text-custom20 font-bold text-gray-900">
            {translate?.how_service_works_title}
          </h4>
          <p className="mx-auto max-w-2xl text-custom14 text-gray-600">
            {translate?.how_service_works_description}
          </p>
        </div>

        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 md:grid-cols-4">
          {howServices?.map((item, index) => {
            return (
              <div
                key={index}
                className="flex flex-col items-center rounded-xl bg-gray-50 p-6 text-center transition hover:shadow-lg"
              >
                <div className="mb-4 h-20 w-20">
                  <SecureImage
                    src={item?.icon_url}
                    alt=""
                    className="h-full w-full object-cover"
                  />
                </div>

                <h5 className="mb-2 text-custom16 font-semibold text-gray-900">
                  {getTranslatedValue(item, "name")}
                </h5>

                <p className="text-custom14 leading-relaxed text-gray-600">
                  {getTranslatedValue(item, "description")}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
