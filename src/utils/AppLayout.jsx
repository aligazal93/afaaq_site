import { Helmet } from "react-helmet-async";
import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import LoadingCard from "../components/LoadingCard";

export default function AppLayout({ children }) {
  const [settings, setSettings] = useState(null);
  const settingsData = useSelector((state) => state.settings.items);

  if (!settingsData) return <LoadingCard />;

  return (
    <>
      <div className="whitespace-pre-wrap">
        <Helmet>
          <title>{settingsData.site_name}</title>
          <link rel="icon" type="image/png" href={settingsData.favicon_icon} />
          <meta
            name="description"
            content="سيارات,اجهزة,عقارات,تصميم,برمجة,حيونات,بيع,شراء,وساطة مالية,تعقيب"
          />
        </Helmet>

        {children}
      </div>
    </>
  );
}
