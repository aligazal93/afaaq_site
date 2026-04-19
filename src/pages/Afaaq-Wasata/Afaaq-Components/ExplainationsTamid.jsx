import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { getLanguageFiles } from "../../../slices/AppLanguage";
import axiosApp from "../../../utils/AxiosConfig";
import LoadingCard from "../../../components/LoadingCard";

export default function ExplainationTamid({ item }) {
  const dispatch = useDispatch();
  const { items } = useSelector((state) => state.AppLanguage);
  const token = useSelector((state) => state.auth.token);
  const translate = items?.file_name;
  const [loading, setLoading] = useState(false);
  const [explanations, setExplanations] = useState([]);
  const settings = useSelector((state) => state.settings.items);

  useEffect(() => {
    dispatch(getLanguageFiles());
  }, [dispatch]);

  const getExplainationsData = async () => {
    setLoading(true);
    try {
      const response = await axiosApp.get("order/order-explanations", {
        headers: {
          Authorization: `Bearer ${token}`,
          "API-TOKEN": token,
        },
        params: {
          order_type: "tamid",
        },
      });

      const data = response?.data?.data || [];
      setExplanations(data);
    } catch (error) {
      console.error("حدث خطأ أثناء جلب بيانات الشروحات:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (token) getExplainationsData();
  }, [token]);

  return (
    <div className="w-full px-4 mt-12">
      <h2 className="text-2xl font-bold text-center mb-8 text-secondary">
        شرح الخدمة
      </h2>

      {loading ? (
        <LoadingCard />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 lg:grid-cols-4 gap-6">
          {explanations.map((exp) => (
            <div
              key={exp.id}
              className="flex flex-col items-center p-4 border rounded-lg shadow-sm hover:shadow-md transition"
            >
              <img
                src={exp.icon_url}
                alt={exp.translated_description || exp.description}
                className="w-20 h-20 object-cover mb-3 rounded"
              />
              <p className="text-center text-custom14 leading-[25px] font-[500] text-secondary">
                {exp.translated_description || exp.description}
              </p>
            </div>
          ))}
        </div>
      )}

      <div className="w-full flex justify-center my-12">
        <div className="w-full max-w-4xl aspect-video rounded-[12px] overflow-hidden shadow-lg">
          <iframe
            src={settings?.tamid_explanation_video}
            className="w-full h-full"
            allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
            title="شرح خدمة تميد"
          ></iframe>
        </div>
      </div>
    </div>
  );
}
