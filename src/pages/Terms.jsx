import React from "react";
import MainMenu from "../components/MainMenu";
import MainBreadcrumb from "../components/MainBreadcrumb";
import { useTranslation } from "react-i18next";
import { useSelector } from "react-redux";

export default function TermsPage() {
  const { t } = useTranslation();
  const settings = useSelector((state) => state.settings.items);
  const { items } = useSelector((state) => state.AppLanguage);
  const translate = items?.file_name;
  return (
    <>
      <MainMenu />
      <MainBreadcrumb />

      <section className="aboutUsSection py-10 bg-gray-50 whitespace-pre-wrap">
        <div className="container  px-4">
          <div className="mb-6">
            <h3 className="text-2xl font-semibold text-gray-800">
              {translate?.terms_conditions}
            </h3>
          </div>

          <div className="bg-white rounded-lg shadow p-6 flex flex-col ">
            {/* <img
              src={settings?.company_logo}
              alt={settings?.company_name}
              className="w-32 h-32 object-contain mb-4"
            /> */}
            {/* <h4 className="text-xl font-bold text-gray-900 mb-2">
              {settings?.terms_conditions}
            </h4> */}
            <div
              className="text-secondary whitespace-pre-wrap"
              dangerouslySetInnerHTML={{ __html: settings?.terms_conditions }}
            />
          </div>
        </div>
      </section>
    </>
  );
}
