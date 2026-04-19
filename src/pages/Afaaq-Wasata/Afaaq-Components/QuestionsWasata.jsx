import React, { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { CiCircleMinus, CiCirclePlus } from "react-icons/ci";
import axiosApp from "../../../utils/AxiosConfig";
import NotDataFound from "../../../components/NoDataFound";
import { useSelector } from "react-redux";
export default function QuestionWasataPage() {
  const { t } = useTranslation();
  const { items } = useSelector((state) => state.AppLanguage);
  const translate = items?.file_name;
  const [faqs, setFaqs] = useState([
    {
      id: 1,
      question: "ما هو طلب التعميد؟",
      answer:
        " طلب التعميد هو إجراء رسمي لاعتماد معاملة لدى جهة حكومية محددة، ويُمنح لك رقم طلب لمتابعتها.",
    },
    {
      id: 2,
      question: " كيف أقدّم طلب تعميد جديد؟",
      answer:
        " طلب التعميد هو إجراء رسمي لاعتماد معاملة لدى جهة حكومية محددة، ويُمنح لك رقم طلب لمتابعتها.",
    },
    {
      id: 3,
      question: "كيف أعرف رقم المعقب أو حالة طلبي؟",
      answer:
        " طلب التعميد هو إجراء رسمي لاعتماد معاملة لدى جهة حكومية محددة، ويُمنح لك رقم طلب لمتابعتها.",
    },
  ]);
  const [activeIndex, setActiveIndex] = useState(null);

  const toggleAccordion = (index) => {
    setActiveIndex(activeIndex === index ? null : index);
  };

  return (
    <div className="questionsWasataSection" style={{ marginTop: "0px" }}>
      <div className="container-fluid">
        <div className="row">
          <div className="col-md-12 col-sm-12 col-xs-12">
            <div className="headBar">
              <h3> {translate?.faqs} </h3>
              <p>
                هنا ستجد إجابات واضحة لأكثر الاستفسارات تكرارًا حول خدمة طلبات
                التعميد، من كيفية تقديم الطلب وحتى متابعة حالته.
              </p>
            </div>
          </div>
          <div className="col-md-12 col-sm-12 col-xs-12">
            <div className="faqSection">
              {faqs.length > 0 ? (
                faqs.map((faq, index) => (
                  <div key={faq.id} className="faq-item">
                    <div
                      className={`faq-question ${
                        activeIndex === index ? "active" : ""
                      }`}
                      onClick={() => toggleAccordion(index)}
                    >
                      {faq.question}
                      <span className="faq-icon">
                        {activeIndex === index ? (
                          <CiCircleMinus />
                        ) : (
                          <CiCirclePlus />
                        )}
                      </span>
                    </div>
                    {activeIndex === index && (
                      <div className="faq-answer">{faq.answer}</div>
                    )}
                  </div>
                ))
              ) : (
                <NotDataFound />
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
