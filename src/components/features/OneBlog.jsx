import React from "react";
import { Link } from "react-router-dom";
import Blog from "../../assets/images/blog.png";
import { FaLeftLong, FaRightLong } from "react-icons/fa6";
import { useTranslation } from "react-i18next";

export default function OneBlog() {
  const { t } = useTranslation();

  return (
    <div className="oneBlogCard">
      <Link>
        {" "}
        <SecureImage src={Blog} alt="" />{" "}
      </Link>
      <Link className="link"> البقاء على اتصال: استكشاف افاق السيولة ... </Link>
      <p>
        التواصل هو المفتاح في أي معاملة ، ويبسط هذا من خلال الدردشة المتكاملة
      </p>
      <Link className="details">
        {" "}
        {t("readMore")} <FaLeftLong />{" "}
      </Link>
    </div>
  );
}
