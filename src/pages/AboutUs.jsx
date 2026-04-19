import React from 'react';
import MainMenu from '../components/MainMenu';
import MainBreadcrumb from '../components/MainBreadcrumb';
import { useTranslation } from 'react-i18next';
import { useSelector } from 'react-redux';
import { Helmet } from 'react-helmet-async';

export default function AboutUs() {
  const { t } = useTranslation();
  const settings = useSelector((state) => state.settings.items);
  const { items } = useSelector((state) => state.AppLanguage);
  const translate = items?.file_name;
  return (
    <>
      <Helmet>
        <title>
          {(settings?.company_name ?? '') + ' | ' + (translate?.aboutUs ?? '')}
        </title>
        <meta name="description" content={`تعرف على ${settings.site_name}`} />
        <link rel="icon" type="image/png" href={settings.favicon_icon} />
      </Helmet>
      <MainMenu />
      <MainBreadcrumb />

      <section className="aboutUsSection py-10 bg-gray-50">
        <div className="container mx-auto px-4">
          <div className="mb-6">
            <h3 className="text-2xl font-semibold text-gray-800">{translate?.aboutUs}</h3>
          </div>

          <div className="bg-white rounded-lg shadow p-6 flex flex-col items-center text-center">
            <img
              src={settings?.company_logo}
              alt={settings?.company_name}
              className="w-32 h-32 object-contain mb-4"
            />
            <h4 className="text-xl font-bold text-gray-900 mb-2">
              {settings?.company_name}
            </h4>
            <div
              className="text-secondary"
              dangerouslySetInnerHTML={{ __html: settings?.about_us }}
            />
          </div>
        </div>
      </section>
    </>
  );
}
