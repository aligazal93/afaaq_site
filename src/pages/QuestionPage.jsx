import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { CiCircleMinus, CiCirclePlus } from 'react-icons/ci';
import axiosApp from '../utils/AxiosConfig';
import NotDataFound from '../components/NoDataFound';
import MainMenu from '../components/MainMenu';
import MainBreadcrumb from '../components/MainBreadcrumb';
import { useSelector } from 'react-redux';
import { Helmet } from 'react-helmet-async';

export default function QuestionPage() {
  const { t } = useTranslation();
  const [faqs, setFaqs] = useState([]);
  const [activeIndex, setActiveIndex] = useState(null);
  const { items } = useSelector((state) => state.AppLanguage);
  const settings = useSelector((state) => state.settings.items);
  const translate = items?.file_name;

  const toggleAccordion = (index) => {
    setActiveIndex(activeIndex === index ? null : index);
  };

  const getFaqs = async () => {
    try {
      const response = await axiosApp.get('faq');
      if (!response.data.error) {
        setFaqs(response.data.data);
      }
    } catch (error) {
      console.error('Error fetching FAQs:', error);
    }
  };

  useEffect(() => {
    getFaqs();
  }, []);

  return (
    <>
<Helmet>
  <title>
    {`${settings?.company_name ?? ''} | ${translate?.faqs ?? ''}`}
  </title>
  {settings?.favicon_icon && (
    <link rel="icon" type="image/png" href={settings.favicon_icon} />
  )}
</Helmet>
      <MainMenu />
      <MainBreadcrumb />
      <div className="questionsSection mt-0 py-10 bg-gray-50">
        <div className="container mx-auto px-4">
          <div className="mb-6">
            <h3 className="text-2xl font-bold">{translate?.faqs}</h3>
          </div>
          {faqs.length > 0 ? (
            <div className="flex flex-col gap-4">
              {faqs.map((faq, index) => (
                <div key={faq.id} className="bg-white shadow rounded overflow-hidden">
                  <button
                    onClick={() => toggleAccordion(index)}
                    className="w-full flex justify-between items-center p-4 text-left focus:outline-none"
                  >
                    <span>
                      {items.code === 'ar' ? faq.translated_question : faq.question}
                    </span>
                    <span className="text-xl">
                      {activeIndex === index ? <CiCircleMinus /> : <CiCirclePlus />}
                    </span>
                  </button>
                  {activeIndex === index && (
                    <div className="p-4 border-t text-gray-700">
                      {items.code === 'ar' ? faq.translated_answer : faq.answer}
                    </div>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <NotDataFound />
          )}
        </div>
      </div>
    </>
  );
}
