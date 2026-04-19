import React, { useState } from "react";
import { FaMapMarkerAlt } from "react-icons/fa";
import { MdMyLocation } from "react-icons/md";
import LoadingCard from "../../components/LoadingCard"; 
import axiosApp from "../../utils/AxiosConfig";

export default function LocationPicker({ onLocationSelect, t }) {
  const [locationInput, setLocationInput] = useState("");
  const [suggestions, setSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const handleInputChange = async (e) => {
    const input = e.target.value;
    setLocationInput(input);
    setShowSuggestions(true);

    if (!input) {
      setSuggestions([]);
      return;
    }

    try {
      const res = await axiosApp.get("get-location", {
        params: { input },
      });
      setSuggestions(res.data.predictions || []);
    } catch (err) {
      console.error(err);
      setSuggestions([]);
    }
  };

  const handleSuggestionClick = async (prediction) => {
    setLocationInput(prediction.description);
    setShowSuggestions(false);

    try {
      const res = await axiosApp.get("get-location", {
        params: { place_id: prediction.place_id },
      });

      const result = res.data?.result;
      const city = result?.city || "";
      const country = result?.country || "";

      onLocationSelect({ city, country });
    } catch (err) {
      console.error(err);
    }
  };

  const handleGeoLocation = async () => {
    setLoading(true);
    setError("");

    if (!navigator.geolocation) {
      setError("المتصفح لا يدعم تحديد الموقع الجغرافي.");
      setLoading(false);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;

        try {
          const res = await axiosApp.get("get-location", {
            params: { lat: latitude, lng: longitude },
          });
          if (res.data && res.data.city && res.data.country) {
            onLocationSelect({
              city: res.data.city,
              country: res.data.country,
            });
          } else {
            setError("لم يتم العثور على نتائج للموقع.");
          }
        } catch (err) {
          setError("فشل في جلب بيانات الموقع.");
        } finally {
          setLoading(false);
        }
      },
      () => {
        setError("فشل في تحديد الموقع.");
        setLoading(false);
      }
    );
  };

  return (
    <div className="locationPicker">
      <div className="mainSearch">
        <div className="inputText">
          <FaMapMarkerAlt />
          <input
            type="text"
            value={locationInput}
            onChange={handleInputChange}
            placeholder="اكتب اسم الموقع أو استخدم الموقع الحالي"
          />
          {showSuggestions && suggestions.length > 0 && (
            <ul className="autocomplete-list">
              {suggestions.map((prediction, index) => (
                <li
                  key={index}
                  onClick={() => handleSuggestionClick(prediction)}
                  className="autocomplete-item"
                >
                  {prediction.description}
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="chooseLocation">
          {loading ? (
            <LoadingCard />
          ) : (
            <button type="button" onClick={handleGeoLocation}>
              <MdMyLocation /> {t("setLocation")}
            </button>
          )}
          {error && <p style={{ color: "red" }}>{error}</p>}
        </div>
      </div>
    </div>
  );
}
