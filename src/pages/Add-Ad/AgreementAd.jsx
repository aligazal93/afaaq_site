import React, { useState } from 'react';
import {
  FaAngleDoubleLeft,
  FaAngleDoubleRight,
  FaAngleLeft,
  FaRegEnvelope,
  FaTimes,
} from 'react-icons/fa';
import { FaArrowRightLong, FaLeftLong } from 'react-icons/fa6';
import { useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';

export default function AgreementAd({ isOpen, onClose }) {
  const [isChecked, setIsChecked] = useState(false);
  const settings = useSelector((state) => state.settings.items);
  const { items } = useSelector((state) => state.AppLanguage);
  const translate = items?.file_name;

  const navigate = useNavigate();
  const goToAddAd = () => {
    navigate('/create-ad');
    onClose();
  };
  return (
    <>
      <div
        className={`fixed inset-0 bg-[#000] z-[99999999]  transition-opacity duration-300 ${
          isOpen ? 'opacity-60 visible' : 'opacity-0 invisible'
        }`}
        onClick={onClose}
      />

      <div
        className="fixed inset-0 bg-black/70 flex justify-center items-center z-[999999999]"
        onClick={onClose}
      >
        <div
          className="bg-white w-[90%] max-w-lg rounded-2xl shadow-xl p-6 relative z-[999999]"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="flex items-center gap-4 w-full">
            <h2 className="text-custom20 font-[500] text-center">اتفاقية الرسوم</h2>
          </div>
          <div>
            <div className="my-2">
              <p className="text-custom14 leading-[30px] whitespace-pre-wrap">
                {settings?.item_commission_terms && (
                  <div
                    className="text-custom14 leading-[30px]"
                    dangerouslySetInnerHTML={{
                      __html: settings.item_commission_terms,
                    }}
                  />
                )}
              </p>
              <label className="flex items-center  my-2 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={isChecked}
                  onChange={(e) => setIsChecked(e.target.checked)}
                  className="peer hidden"
                />

                <div
                  className="block w-[30px] h-[30px] mt-[10px] rounded-md border-2 border-gray-300 transition-all duration-200
                    peer-checked:bg-primary
                    peer-checked:border-primary"
                >
                  <svg
                    className="w-3 h-3 text-white opacity-0 transition-opacity duration-200 peer-checked:opacity-100"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="3"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M5 13l4 4L19 7"
                    />
                  </svg>
                </div>
                <p className="mx-2 text-custom14 mt-2 text-secondary font-[700]">
                  {translate?.agree_to} اتفاقية الرسوم
                </p>
              </label>
              {isChecked && (
                <button
                  onClick={goToAddAd}
                  className="flex items-center justify-center bg-primary px-4 p-2 rounded-[14px] mt-4 text-center text-white"
                >
                  {translate?.continue}
                  <FaAngleDoubleLeft className="text-white mx-2" />
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
