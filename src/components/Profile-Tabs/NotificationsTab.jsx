import React, { useEffect, useState } from "react";
import Logo from "../../assets/images/logo-icon.png";
import LoadingCard from "../LoadingCard";
import axiosApp from "../../utils/AxiosConfig";
import { useSelector } from "react-redux";
import SecureImage from "../features/SecureImage";

export default function NotificationsTab() {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const { token } = useSelector((state) => state.auth);

  useEffect(() => {
    const fetchNotifications = async () => {
      try {
        const response = await axiosApp.get("get-notification-list", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (response.data.error === false) {
          setNotifications(response.data.data.data);
        }
      } catch (error) {
        console.error("خطأ في جلب الإشعارات:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchNotifications();
  }, [token]);

  if (loading) {
    return <LoadingCard />;
  }

  return (
    <div className="space-y-4">
      {notifications.length > 0 ? (
        notifications.map((item) => (
          <div
            key={item.id}
            className="flex items-center gap-4 p-4 bg-white rounded-xl shadow hover:shadow-md transition"
          >
            <div className="w-14 h-14 rounded-full overflow-hidden border flex-shrink-0">
              <SecureImage
                src={item.image || Logo}
                alt={item.title}
                className="w-full h-full object-contain"
              />
            </div>

            {/* Content */}
            <div className="flex-1">
              <h3 className="font-semibold text-custom14 text-gray-800">
                {item.title}
              </h3>
              <h5 className="text-custom12 text-gray-500">{item.message}</h5>
            </div>

            {/* Date */}
            <div className="text-xs text-gray-600 whitespace-nowrap">
              {item.created_at ? item.created_at.slice(0, 10) : ""}
            </div>
          </div>
        ))
      ) : (
        <p className="text-center text-gray-500 py-10">
          لا توجد إشعارات حالياً
        </p>
      )}
    </div>
  );
}
