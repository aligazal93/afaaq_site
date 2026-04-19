import React, { useEffect, useRef, useState } from 'react';
import { FaTimes } from 'react-icons/fa';
import { useDispatch, useSelector } from 'react-redux';
import { verifyCode } from '../../slices/Auth';
import { useNavigate } from 'react-router-dom';
import LoadingCard from '../LoadingCard';
import { useTranslation } from 'react-i18next';
import { getLanguageFiles } from '../../slices/AppLanguage';
import { requestPermission } from '../../utils/firebase';
import axiosApp from '../../utils/AxiosConfig';
import toast from 'react-hot-toast';
import { number } from 'framer-motion';

export default function OtpModal({ isOpen, onClose, phone }) {
  if (!isOpen) return null;

  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { t } = useTranslation();
  const { items } = useSelector((state) => state.AppLanguage);
  const translate = items?.file_name;
  const isLoading = useSelector((state) => state.auth.isLoading);

  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [fcmId, setFcmIdLocal] = useState(null);
  const [timer, setTimer] = useState(60);
  const [canResend, setCanResend] = useState(false);

  const inputRefs = useRef([...Array(6)].map(() => React.createRef()));

  useEffect(() => {
    dispatch(getLanguageFiles());

    const generateFcm = async () => {
      try {
        const fcmToken = await requestPermission();
        if (fcmToken) {
          setFcmIdLocal(fcmToken);
        }
      } catch (err) {
        console.error('❌ Error generating FCM ID:', err);
      }
    };

    generateFcm();
  }, [dispatch]);

  useEffect(() => {
    if (timer <= 0) {
      setCanResend(true);
      return;
    }

    const countdown = setInterval(() => {
      setTimer((prev) => prev - 1);
    }, 1000);

    return () => clearInterval(countdown);
  }, [timer]);

  const handleChange = (index, value) => {
    if (value.length <= 1) {
      const newOtp = [...otp];
      newOtp[index] = value;
      setOtp(newOtp);

      if (value && index < inputRefs.current.length - 1) {
        inputRefs.current[index + 1].current.focus();
      }
    }
  };

  const handleKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      inputRefs.current[index - 1].current.focus();
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await dispatch(
        verifyCode({ otp, number: phone, fcm_id: fcmId }),
      ).unwrap();
      onClose();
      navigate('/');
    } catch (err) {
      console.error('❌ Verify OTP failed:', err);
    }
  };

  const handleResendOtp = async () => {
    try {
      const { data } = await axiosApp.get(`get-otp?number=${phone}`);
      if (!data.error) {
        toast.success('✅ تم إرسال كود جديد!');
        setTimer(60);
        setCanResend(false);
      } else {
        toast.error('حدث خطأ أثناء إعادة الإرسال.');
      }
    } catch (err) {
      console.error('❌ Resend OTP failed:', err);
      toast.error('فشل في إرسال الكود، حاول لاحقًا.');
    }
  };

  return (
    <>
      <div
        className={`fixed inset-0 bg-[#000] z-40 transition-opacity duration-300 ${
          isOpen ? 'opacity-40 visible' : 'opacity-0 invisible'
        }`}
        onClick={onClose}
      ></div>
      <div
        className="fixed inset-0 bg-black/60 flex items-center justify-center z-[999999]"
        onClick={onClose}
      >
        <div
          className="bg-white w-[90%] max-w-xl rounded-2xl shadow-lg p-6 relative animate-fadeIn"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-custom16 font-[700] text-secondary">
              {translate?.otpSentSuccess}
            </h2>
            <FaTimes
              onClick={onClose}
              className="cursor-pointer text-gray-600 hover:text-red-500"
            />
          </div>

          <h1 className="text-center text-xl font-bold mb-4">{phone}</h1>

          <form onSubmit={handleSubmit} dir="ltr">
            <div className="flex justify-between gap-2 mb-6">
              {otp.map((digit, index) => (
                <input
                  key={index}
                  type="text"
                  maxLength="1"
                  inputMode="numeric"
                  className="w-12 h-12 text-center border border-gray-300 rounded-lg text-lg font-bold focus:border-primary focus:ring-primary outline-none"
                  value={digit}
                  ref={inputRefs.current[index]}
                  onChange={(e) => handleChange(index, e.target.value)}
                  onKeyDown={(e) => handleKeyDown(index, e)}
                />
              ))}
            </div>

            {isLoading ? (
              <LoadingCard />
            ) : (
              <button
                type="submit"
                className="w-full bg-primary text-white py-2 rounded-lg text-custom14 font-semibold hover:bg-primary/90 transition"
              >
                {translate?.verify}
              </button>
            )}
          </form>

          {/* TIMER */}
          {!canResend ? (
            <p className="mt-4 text-center text-gray-600">
              <strong className="text-primary">{timer}</strong> ثانية
            </p>
          ) : (
            <button
              onClick={handleResendOtp}
              className="mt-4 w-full text-primary font-semibold text-custom14"
            >
              {translate?.resendOtp}
            </button>
          )}
        </div>
      </div>
    </>
  );
}
