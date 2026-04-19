import React from 'react';
import { useTranslation } from 'react-i18next';
import { BiError } from 'react-icons/bi';
import { useSelector } from 'react-redux';
import { Link } from 'react-router-dom';

export default function NotFoundPage() {
  const { t } = useTranslation();
  const { items } = useSelector((state) => state.AppLanguage);
  const translate = items?.file_name;

  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-100 px-4">
      <div className="text-center">
        <div className="text-red-500 mb-4 flex justify-center">
          <BiError className="text-[80px] md:text-[140px]" />
        </div>
        <h4 className="text-2xl md:text-3xl font-bold text-gray-800 mb-4 mt-2">
          {translate?.pageNotFound}
        </h4>
        <Link
          to="/"
          className="inline-block mt-2 bg-primary text-white font-semibold px-6 py-3 rounded-lg hover:bg-primary/90 transition"
        >
          {translate?.backToHome}
        </Link>
      </div>
    </div>
  );
}
