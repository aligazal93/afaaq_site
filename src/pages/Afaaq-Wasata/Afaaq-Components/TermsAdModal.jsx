import React, { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import Terms from "../../../assets/images/terms.png";
import { getLanguageFiles } from "../../../slices/AppLanguage";
import { useDispatch, useSelector } from "react-redux";

export default function TermsAdModal({ onClose }) {
  const { items } = useSelector((state) => state.AppLanguage);
  const settings = useSelector((state) => state.settings.items);
  const [isOpen, setIsOpen] = useState(true);

  const dispatch = useDispatch();
  const translate = items?.file_name;

  useEffect(() => {
    dispatch(getLanguageFiles());
  }, [dispatch]);

  return (
    <>
      <div
        className={`fixed inset-0 bg-[#000] z-[99999999] transition-opacity duration-300 ${
          isOpen ? "opacity-60 visible" : "opacity-0 invisible"
        }`}
        onClick={onClose}
      />

      <div
        className="fixed inset-0 bg-black/70 flex justify-center items-center z-[999999999]"
        onClick={onClose}
      >
        <div
          className="bg-white w-[90%] max-w-2xl rounded-2xl shadow-xl p-6 relative z-[999999]"
          onClick={(e) => e.stopPropagation()}
        >
          <img
            src={Terms}
            alt="terms"
            className="w-[100px] mx-auto block mb-4 rounded"
          />
          <h2 className="text-xl font-bold mb-4 text-center">
            {translate?.termsConditions}
          </h2>
          <div  className="text-custom14 text-secondary mb-6 overflow-y-auto max-h-[350px] whitespace-pre-wrap "
          dangerouslySetInnerHTML={{ __html: settings?.item_mandate_terms_usage || '' }} />
          <button
            onClick={onClose}
            className="bg-primary mx-auto block text-white px-4 py-2 rounded hover:opacity-90"
          >
            {translate?.cancel}
          </button>
        </div>
      </div>
    </>
  );
}
