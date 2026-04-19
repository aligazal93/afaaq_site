import { Link } from "react-router-dom";
import GooglePlay from "../../../assets/images/googlePlay.png";
import AppStore from "../../../assets/images/appstore.png";
import BkLines from "../../../assets/images/lines.png";

import { useSelector } from "react-redux";

export default function Banner() {
  const settings = useSelector((state) => state.settings.items);
  const { items: languageItems } = useSelector((state) => state.AppLanguage);
  const translate = languageItems?.file_name;

  return (
    <div className="container relative bg-primary p-10 rounded-lg mt-[100px] bg-cover bg-center">
      <div className="w-[60%] ">
        <h3 className="text-white text-custom24 font-[700]">
          {translate?.banner_app_header}
        </h3>
        <p className="w-full md:w-[50%]  text-white mb-3 font-[500] text-custom18 leading-[20px] mt-2">
          {translate?.banner_app_description}
        </p>
      </div>

      <div className="flex items-center gap-2 mt-6">
        <Link to={settings?.app_store_link}>
          <SecureImage
            src={AppStore}
            priority={true}
            alt="Logo"
            className="w-25 h-auto"
          />
        </Link>
        <Link to={settings?.play_store_link}>
          <SecureImage
            src={GooglePlay}
            priority={true}
            alt="Logo"
            className="w-25 h-auto"
          />
        </Link>
      </div>

      <img
        className="absolute w-[400px] top-[50px] left-10 -translate-y-1/2 hidden md:block md:w-[400px] xl:block ltr:right-10 ltr:left-auto "
        src={settings?.banner_app_image}
        alt=""
      />
    </div>
  );
}
