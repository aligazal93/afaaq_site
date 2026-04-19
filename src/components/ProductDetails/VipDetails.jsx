import React from "react";
import { FaRegLightbulb } from "react-icons/fa";
import Brand from "../../assets/images/brand.png";
import stars from "../../assets/images/stars.png";
import colors from "../../assets/images/colors.png";
import { useTranslation } from "react-i18next";

export default function VipDetails() {
  const { t } = useTranslation();
  return (
    <div className="vipDetails">
      <div className="col-md-12 col-sm-12 col-xs-12">
        <div className="headLabel">
          <h4>
            {" "}
            <FaRegLightbulb /> {t("mainDetails")}{" "}
          </h4>
        </div>

        <div className="features">
          <div className="one">
            <div className="icon">
              <div className="pic">
                <SecureImage src={Brand} alt="" />
              </div>
              <h5> {t("brand")} : </h5>
            </div>
            <div className="content">
              <h3> {t("sampleText")} </h3>
            </div>
          </div>
          <div className="one">
            <div className="icon">
              <div className="pic">
                <SecureImage src={stars} alt="" />
              </div>
              <h5> {t("features")} : </h5>
            </div>
            <div className="content">
              <h3> {t("sampleText")} </h3>
            </div>
          </div>
          <div className="one">
            <div className="icon">
              <div className="pic">
                <SecureImage src={colors} alt="" />
              </div>
              <h5> {t("color")} : </h5>
            </div>
            <div className="content">
              <h3> {t("sampleText")} </h3>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
