import React, { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import NotDataFound from "../../components/NoDataFound";
import { CiCircleMinus, CiCirclePlus } from "react-icons/ci";
import axiosApp from "../../utils/AxiosConfig";
import { useDispatch, useSelector } from "react-redux";
import { getLanguageFiles } from "../../slices/AppLanguage";

export default function WasataQuestions() {
  const { t } = useTranslation();
  const [faqs, setFaqs] = useState([]);
  const [activeIndex, setActiveIndex] = useState(null);
  const token = useSelector((state) => state.auth.token);
  const { items } = useSelector((state) => state.AppLanguage);
  const dispatch = useDispatch();
  const translate = items?.file_name;

  useEffect(() => {
    dispatch(getLanguageFiles());
  }, [dispatch]);

  const toggleAccordion = (index) => {
    setActiveIndex(activeIndex === index ? null : index);
  };

  const getWasataFaqs = async () => {
    try {
      const response = await axiosApp.get("order/faqs", {
        headers: {
          Authorization: `Bearer ${token}`,
          "API-TOKEN": token,
        },
      });
      setFaqs(response.data.data);
    } catch (error) {
      console.error(error);
    }
  };

  useEffect(() => {
    getWasataFaqs();
  }, []);

  return (
    <div className="w-full bg-white py-14">
      <div className="mx-auto max-w-6xl px-4">
        {/* Head */}
        <div className="mb-12 text-center">
          <h3 className="mb-3 text-custom20 font-bold text-gray-900">
            {translate?.faqs}
          </h3>
        </div>

        {/* FAQ Section */}
        <div className="space-y-4">
          {faqs.length > 0 ? (
            faqs.map((faq, index) => (
              <div
                key={faq.id}
                className="overflow-hidden rounded-xl border border-gray-200 bg-gray-50 transition"
              >
                <div
                  onClick={() => toggleAccordion(index)}
                  className={`flex cursor-pointer items-center justify-between px-6 py-4 text-sm font-semibold transition ${
                    activeIndex === index
                      ? "bg-primary text-white"
                      : "text-gray-800 hover:bg-gray-100"
                  }`}
                >
                  <span>
                    {items?.code === "ar"
                      ? faq.translated_question
                      : faq.question}
                  </span>
                  <span className="text-xl">
                    {activeIndex === index ? (
                      <CiCircleMinus />
                    ) : (
                      <CiCirclePlus />
                    )}
                  </span>
                </div>

                {activeIndex === index && (
                  <div className="px-6 py-4 text-sm leading-relaxed text-gray-600 bg-white">
                    {items.code === "ar" ? faq.translated_answer : faq.answer}
                  </div>
                )}
              </div>
            ))
          ) : (
            <NotDataFound />
          )}
        </div>
      </div>
    </div>
  );
}
