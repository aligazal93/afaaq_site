import React, { useState } from 'react'
import { FaRegEnvelope, FaTimes } from 'react-icons/fa';
import { Link } from 'react-router-dom';
import Ksa from '../../assets/images/ksa.png'
import { FcGoogle } from 'react-icons/fc';
import { useTranslation } from 'react-i18next';
export default function SignUpModal({isOpen, onClose, onSwitchToLogin }) {
    const [phone, setPhone] = useState("");
    if (!isOpen) return null;
    const handleOverlayClick = () => {
        onClose();
    };
    const { t } = useTranslation();
    return (
        <div className="authModalOverlay" onClick={handleOverlayClick}>
            <div className="modalContent" onClick={(e) => e.stopPropagation()}>
                <h2>  {t("loginTitle")}   <FaTimes onClick={onClose} /> </h2>
                <h4> {t("alreadyHaveAccount")} <Link onClick={() => { onClose(); onSwitchToLogin(); }}> {t("login")} </Link> </h4>
                <form className='authForm'>
                    <label> {t("emailOrPhone")}  </label>
                    <input type="text" className='emailInput' placeholder={t("enterEmailOrPhone")} />

                    <button> {t("createNewAccount")}  </button>
                    <div className="other">
                        <h5> {t("orLoginWith")}  </h5>
                        <hr className='line' />
                    </div>
                    <button className='google'><FcGoogle /> {t("loginWithGoogle")}  </button>
                    <button className='google'><FaRegEnvelope /> {t("continueWithEmail")}  </button>
                    <h6 className='title'> {t("agreementText")}
                        <a href="">   {t("termsOfService")} {t("privacyPolicy")}      </a>
                        </h6>

                </form>

            </div>
        </div>
    )
}
