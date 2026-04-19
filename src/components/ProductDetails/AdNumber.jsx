import React from "react";
import { useDispatch, useSelector } from "react-redux";
import Afaaq from "../../assets/images/afaq-q.png";
import { Link } from "react-router-dom";
import NotDataFound from "../NoDataFound";
import SecureImage from "../features/SecureImage";

export default function AdNumber({ product }) {
  const { items } = useSelector((state) => state.AppLanguage);
  const dispatch = useDispatch();
  const translate = items?.file_name;
  if (!product) return null;
  console.log(product);
  return (
    <div className="w-full p-4 bg-white shadow rounded-lg border border-gray-100">
      <h6 className="text-secondary text-custom12 font-[500]">
        {translate?.adId} : #{product.id}
      </h6>
      {product.accepts_wasata === 1 || product.accepts_wasata === "1" ? (
        <Link
          to="/wasata/wasata-Ad"
          state={{
            from: window.location.href,
            productId: product.id,
            adData: product,
          }}
          className="mt-3 flex items-center gap-2 text-secondary font-[500] text-custom12"
        >
          <SecureImage src={Afaaq} alt="" className="w-6 h-6 mt-[2px]" />
          {translate?.taamidSubtitle}
        </Link>
      ) : null}
    </div>
  );
}
