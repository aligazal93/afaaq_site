import React, { useEffect, useState } from "react";
import { FaMapMarkerAlt, FaRegEnvelope, FaTimes } from "react-icons/fa";
import { FcGoogle } from "react-icons/fc";
import { useTranslation } from "react-i18next";
import { MdMyLocation } from "react-icons/md";
import LoadingCard from "../LoadingCard";
import { setLocationData } from "../../slices/Location";
import axiosApp from "../../utils/AxiosConfig";
import { useDispatch, useSelector } from "react-redux";
import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  useMapEvent,
} from "react-leaflet";
import Logo from "../../assets/images/pin.png";
import LogoSelected from "../../assets/images/pin.png";
import LogoDefault from "../../assets/images/pin.png";

import "leaflet/dist/leaflet.css";
import L from "leaflet";
import toast from "react-hot-toast";
import ChooseLocationManually from "./ChooseLocationManually";
import { getLanguageFiles } from "../../slices/AppLanguage";

export default function LocationMap({ isOpen, onClose }) {
  const dispatch = useDispatch();
  const [location, setLocation] = useState(null);
  const [error, setError] = useState("");
  const [address, setAddress] = useState(null);
  const [loading, setLoading] = useState(false);
  const [locationInput, setLocationInput] = useState("");
  const [suggestions, setSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [selectedPosition, setSelectedPosition] = useState(null);
  const { city, country, latitude, longitude } = useSelector(
    (state) => state.location
  );
  const [latLng, setLatLng] = useState({ lat: "", lng: "" });
  const [coords, setCoords] = useState(null);
  const [showInitialMap, setShowInitialMap] = useState(true);
  const { items } = useSelector((state) => state.AppLanguage);
  const translate = items?.file_name;

  const handleInputChange = async (e) => {
    const value = e.target.value;
    setLocationInput(value);
    if (value.trim().length === 0) {
      setSuggestions([]);
      setShowSuggestions(false);
      return;
    }

    try {
      const response = await axiosApp.get("get-location", {
        params: { search: value },
      });

      const predictions = response?.data?.data?.predictions || [];
      setSuggestions(predictions);
      setShowSuggestions(true);
    } catch (err) {
      console.error("Autocomplete error:", err);
      setSuggestions([]);
      setShowSuggestions(false);
    }
  };

  const handleSuggestionClick = async (prediction) => {
    try {
      const city = prediction.structured_formatting?.main_text || "";
      const country = prediction.structured_formatting?.secondary_text || "";

      const response = await axiosApp.get("get-location", {
        params: {
          place_id: prediction.place_id,
        },
      });

      const results = response?.data?.data?.results || [];
      const firstResult = results[0];

      const latitude = firstResult?.geometry?.location?.lat || "";
      const longitude = firstResult?.geometry?.location?.lng || "";

      setLocationInput(prediction.description);
      setSuggestions([]);
      setShowSuggestions(false);

      localStorage.setItem("city", city);
      localStorage.setItem("country", country);
      localStorage.setItem("latitude", latitude);
      localStorage.setItem("longitude", longitude);

      dispatch(
        setLocationData({
          city,
          country,
          latitude,
          longitude,
        })
      );

      setAddress({ city, country });
      toast.success("تم تحديد الموقع بنجاح");
      onClose();
    } catch (err) {
      console.error("Error getting suggestion details:", err);
      toast.error("تعذر تحديد إحداثيات الموقع");
    }
  };

  function ClickHandler({ onClick }) {
    useMapEvent("click", (e) => {
      onClick(e);
    });
    return null;
  }

  const extractFromPredictions = (predictions) => {
    const firstPrediction = predictions[0];
    const terms = firstPrediction.terms;

    const country = terms[terms.length - 1]?.value || "";
    const city = terms[terms.length - 2]?.value || "";
    return { city, country };
  };

  const extractFromResults = (results) => {
    let city = "";
    let country = "";

    for (const result of results) {
      for (const component of result.address_components) {
        if (component.types.includes("administrative_area_level_2") && !city) {
          city = component.long_name;
        }
        if (component.types.includes("country") && !country) {
          country = component.long_name;
        }
      }
    }

    return { city, country };
  };

  const handleGeoLocation = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (!navigator.geolocation) {
        setError("المتصفح لا يدعم تحديد الموقع الجغرافي.");
        setLoading(false);
        return;
      }

      const position = await new Promise((resolve, reject) => {
        navigator.geolocation.getCurrentPosition(resolve, reject);
      });

      const { latitude, longitude } = position.coords;
      setLocation({ latitude, longitude });

      const response = await axiosApp.get("get-location", {
        params: { lat: latitude, lng: longitude },
      });

      const results = response?.data?.data?.results;

      if (results?.length) {
        const { city, country } = extractFromResults(results);

        if (city && country) {
          localStorage.setItem("city", city);
          localStorage.setItem("country", country);
          localStorage.setItem("latitude", latitude);
          localStorage.setItem("longitude", longitude);

          dispatch(
            setLocationData({
              city,
              country,
              latitude,
              longitude,
            })
          );

          setAddress({ city, country });
          toast.success(response.data.message || "تم تحديد الموقع بنجاح");
          onClose();
        } else {
          setError("لم يتم العثور على المدينة أو الدولة.");
        }
      } else {
        setError("لم يتم العثور على نتائج للموقع.");
      }
    } catch (err) {
      console.error("Error in geolocation:", err);
      setError("حدث خطأ أثناء محاولة جلب الموقع.");
    } finally {
      setLoading(false);
    }
  };

  const handleMapLocationSelect = async (lat, lng) => {
    try {
      const response = await axiosApp.get("get-location", {
        params: { lat, lng },
      });

      const results = response?.data?.data?.results;

      if (results?.length) {
        const { city, country } = extractFromResults(results);

        if (city && country) {
          localStorage.setItem("city", city);
          localStorage.setItem("country", country);
          localStorage.setItem("latitude", lat);
          localStorage.setItem("longitude", lng);
          dispatch(
            setLocationData({ city, country, latitude: lat, longitude: lng })
          );
          toast.success("تم اختيار الموقع وتحديد المدينة والدولة");
        } else {
          toast.error("لم يتم العثور على المدينة أو الدولة.");
        }
      } else {
        toast.error("لم يتم العثور على نتائج للموقع.");
      }
    } catch (err) {
      console.error("Error fetching location from map click:", err);
      toast.error("حدث خطأ أثناء محاولة جلب الموقع.");
    }
  };

  useEffect(() => {
    if (!navigator.geolocation) {
      toast.error(translate?.geoLocationNotSupported);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;

        setSelectedPosition([latitude, longitude]);

        localStorage.setItem("latitude", latitude);
        localStorage.setItem("longitude", longitude);

        dispatch(
          setLocationData({
            latitude,
            longitude,
          })
        );
      },
      (error) => {
        toast.error(translate?.locationSetFailed);
        console.error(error);
      }
    );
  }, [
    dispatch,
    translate?.geoLocationNotSupported,
    translate?.locationSetFailed,
  ]);

  useEffect(() => {
    dispatch(getLanguageFiles());
  }, [dispatch]);

  const { t } = useTranslation();
  if (!isOpen) return null;
  const handleOverlayClick = () => {
    dispatch(
      setLocationData({
        city: "",
        country: "",
        latitude: "",
        longitude: "",
      })
    );
    onClose();
  };
  const closeModal = () => {
    if (city === "" && country === "")
      dispatch(
        setLocationData({
          latitude: "",
          longitude: "",
        })
      );
    onClose();
  };

  const getIcon = (type) => {
    return L.icon({
      iconUrl: type === "selected" ? LogoSelected : LogoDefault,
      iconSize: [50, 50],
      iconAnchor: [25, 50],
      popupAnchor: [0, -50],
    });
  };

  return (
    <>
      <div
        className={`fixed inset-0 bg-[#000] z-40 transition-opacity z-[99999999] duration-300 ${
          isOpen ? "opacity-40 visible" : "opacity-0 invisible"
        }`}
        onClick={onClose}
      ></div>
      <div
        className="fixed inset-0 bg-black/60 z-[9999999999999] flex justify-center items-center"
        onClick={closeModal}
      >
        {/* Modal Box */}
        <div
          className="bg-white w-[95%] max-w-xl rounded-2xl shadow-xl p-5 relative animate-fadeIn z-[9999999999999]"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-custom14 font-[500]">
              {translate?.selectLocation}
            </h3>

            <button
              onClick={handleOverlayClick}
              className="text-gray-500 hover:text-black text-sm"
            >
              {translate?.cancel}
            </button>
          </div>

          {/* Search Input */}
          <div className="mb-4">
            <div className="flex items-center border rounded-lg p-3 gap-3">
              <FaMapMarkerAlt className="text-gray-500 text-lg" />
              <div className="flex-1 relative">
                <input
                  type="text"
                  value={locationInput}
                  onChange={handleInputChange}
                  placeholder={translate?.addYourAddress}
                  className="w-full outline-none text-custom12"
                />

                {showSuggestions && suggestions.length > 0 && (
                  <ul className="absolute bg-white border rounded-lg shadow-md w-full top-10 left-0 max-h-56 overflow-y-auto z-[9999]">
                    {suggestions.map((prediction, index) => (
                      <li
                        key={index}
                        onClick={() => handleSuggestionClick(prediction)}
                        className="p-2 cursor-pointer hover:bg-gray-100 text-sm"
                      >
                        {prediction.description}
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              {/* Locate Me */}
              <div>
                {loading ? (
                  <LoadingCard />
                ) : (
                  <button
                    type="button"
                    onClick={handleGeoLocation}
                    className="flex items-center gap-1 text-primary text-custom12"
                  >
                    <MdMyLocation className="text-lg" />
                    {translate?.locateMe}
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Map Section */}
          {selectedPosition && (
            <>
              <div className="w-full h-[300px] rounded-xl overflow-hidden mb-4">
                <MapContainer
                  className="w-full h-full"
                  center={selectedPosition}
                  zoom={14}
                  scrollWheelZoom={true}
                >
                  <ClickHandler
                    onClick={async (e) => {
                      const { lat, lng } = e.latlng;
                      setSelectedPosition([lat, lng]);
                      await handleMapLocationSelect(lat, lng);
                    }}
                  />

                  <TileLayer
                    attribution="&copy; OpenStreetMap"
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                  />

                  <Marker
                    key={selectedPosition?.join(",")}
                    position={selectedPosition}
                    icon={getIcon("selected")}
                  />
                </MapContainer>
              </div>

              {/* Choose Manually */}
              <ChooseLocationManually
                onLocationSelect={setCoords}
                onClose={onClose}
              />
            </>
          )}
        </div>
      </div>
    </>
  );
}
