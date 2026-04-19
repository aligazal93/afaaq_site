import React from "react";
import AppPic from "../assets/images/app.png";
export default function BannerApp() {
  return (
    <div className="AppBanner">
      <div className="container">
        <div className="row">
          <div className="col-md-12 col-sm-12 col-xs-12">
            <div className="pic">
              <SecureImage src={AppPic} alt="" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
