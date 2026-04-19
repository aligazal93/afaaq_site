import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link, useNavigate } from 'react-router-dom';
import { getLanguageFiles } from '../../slices/AppLanguage';
import { useTranslation } from 'react-i18next';
import LoginModal from '../../components/features/LoginModal';
import OtpModal from '../../components/features/OtpModal';

export default function Menu() {
  const { items } = useSelector((state) => state.AppLanguage);
  const dispatch = useDispatch();
  const translate = items?.file_name;
  const { t } = useTranslation();
  const { token } = useSelector((state) => state.auth);
  const [activeModal, setActiveModal] = useState(null);
  const [showOtpModal, setShowOtpModal] = useState(false);
  const [otpPhone, setOtpPhone] = useState('');

  const navigate = useNavigate();

  useEffect(() => {
    dispatch(getLanguageFiles());
  }, [dispatch]);

  const handleWasataQuestions = () => {
    navigate('/wasata/wasata/questions');
  };

  return (
    <>
      <div className="w-full bg-white shadow-sm">
        <div className="mx-auto max-w-7xl px-4">
          <div className="flex justify-center">
            <ul className="flex flex-wrap items-center gap-6 py-4 text-sm font-medium text-gray-700">
              <li>
                <Link to="/wasata" className="transition hover:text-primary">
                  {translate?.home}
                </Link>
              </li>

              <li>
                <button
                  onClick={() => {
                    if (token) {
                      navigate('/wasata/wasata-orders');
                    } else {
                      setActiveModal('login');
                    }
                  }}
                  className="transition hover:text-primary"
                >
                  {translate?.orders}
                </button>
              </li>

              <li>
                <button
                  onClick={handleWasataQuestions}
                  className="transition hover:text-primary"
                >
                  {translate?.faqs}
                </button>
              </li>

              <li>
                <Link
                  to="/wasata/contact-us"
                  className="transition hover:text-primary"
                >
                  {translate?.contactUs}
                </Link>
              </li>
            </ul>
          </div>
        </div>
      </div>

      {activeModal === 'login' && (
        <LoginModal
          isOpen={true}
          onClose={() => setActiveModal(null)}
          onSwitchToSignUp={() => setActiveModal('signup')}
          onSuccess={(phoneNumber) => {
            setActiveModal(null);
            setShowOtpModal(true);
            setOtpPhone(phoneNumber);
          }}
        />
      )}

      {showOtpModal && (
        <OtpModal
          isOpen={showOtpModal}
          phone={otpPhone}
          onClose={() => setShowOtpModal(false)}
          onSwitchToLogin={() => {
            setShowOtpModal(false);
            setActiveModal('login');
          }}
        />
      )}
    </>
  );
}
