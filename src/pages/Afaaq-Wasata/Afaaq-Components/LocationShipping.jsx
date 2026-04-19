import React, { useState, useEffect, useRef } from "react";
import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  useMapEvents,
  useMap,
} from "react-leaflet";
import "leaflet/dist/leaflet.css";
import L from "leaflet";
import toast from "react-hot-toast";

import iconRetinaUrl from "leaflet/dist/images/marker-icon-2x.png";
import iconUrl from "leaflet/dist/images/marker-icon.png";
import shadowUrl from "leaflet/dist/images/marker-shadow.png";
import { useSelector } from "react-redux";

const DefaultIcon = L.icon({
  iconRetinaUrl,
  iconUrl,
  shadowUrl,
  iconSize: [25, 41],
  iconAnchor: [12, 41],
});
L.Marker.prototype.options.icon = DefaultIcon;

/* -------------------- التقاط النقر على الخريطة -------------------- */
function LocationSelector({ onChangePosition }) {
  useMapEvents({
    click(e) {
      const { lat, lng } = e.latlng;
      onChangePosition([lat, lng]);
    },
  });
  return null;
}

export default function LocationShipping({ onLocationChange }) {
  const [position, setPosition] = useState(null);
  const [address, setAddress] = useState("");
  const [suggestions, setSuggestions] = useState([]);
  const [loadingSearch, setLoadingSearch] = useState(false);
  const { items: languageItems } = useSelector((state) => state.AppLanguage);
  const translate = languageItems?.file_name || { yes: "نعم", no: "لا" };
  const mapRef = useRef(null);
  const [searchText, setSearchText] = useState("");
  const [debouncedText, setDebouncedText] = useState("");

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedText(searchText);
    }, 500); // 500ms debounce

    return () => clearTimeout(handler);
  }, [searchText]);

  useEffect(() => {
    if (debouncedText.length < 3) return;

    searchLocation(debouncedText);
  }, [debouncedText]);

  const fetchAddress = async (lat, lng) => {
    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&accept-language=en&namedetails=1&addressdetails=1`
      );

      const data = await res.json();

      const address = data.address || {};
      const names = data.namedetails || {};

      // helper function ترجّع الإنجليزي فقط
      const getEnglish = (primary, fallbackKey) => {
        if (primary && /^[\x00-\x7F]*$/.test(primary)) return primary;
        if (names[`${fallbackKey}:en`]) return names[`${fallbackKey}:en`];
        if (names["name:en"]) return names["name:en"];
        return primary || "";
      };

      const country = getEnglish(address.country, "country");

      const city = getEnglish(
        address.city || address.town || address.village,
        "city"
      );

      const region = getEnglish(
        address.suburb || address.neighbourhood || address.district,
        "suburb"
      );

      const fullAddress = getEnglish(data.display_name, "name");

      const locationData = {
        receiver_latitude: lat,
        receiver_longitude: lng,
        receiver_country: country,
        receiver_city: city,
        receiver_region: region,
        receiver_address: fullAddress,
      };

      setAddress(fullAddress);
      onLocationChange(locationData);
    } catch (err) {
      console.error(err);
    }
  };

  const handleChangePosition = (newPos) => {
    setPosition(newPos);
    fetchAddress(newPos[0], newPos[1]);

    if (mapRef.current) {
      mapRef.current.flyTo(newPos, 14, {
        animate: true,
        duration: 1.5,
      });
    }
  };

  useEffect(() => {
    if (position && mapRef.current) {
      mapRef.current.flyTo(position, mapRef.current.getZoom(), {
        animate: true,
        duration: 1.5,
      });
    }
  }, [position]);

  const searchLocation = async (text) => {
    if (!text || text.length < 3) {
      setSuggestions([]);
      return;
    }

    setLoadingSearch(true);
    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(
          text
        )}&limit=5&accept-language=en`
      );
      const data = await res.json();
      setSuggestions(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingSearch(false);
    }
  };

  const handleSelectSuggestion = (item) => {
    const lat = parseFloat(item.lat);
    const lon = parseFloat(item.lon);

    const newPos = [lat, lon];
    setPosition(newPos);
    setSuggestions([]);
    setSearchText(item.display_name);

    if (mapRef.current) {
      mapRef.current.flyTo(newPos, 14, { animate: true, duration: 1.5 });
    }

    fetchAddress(lat, lon);
  };

  useEffect(() => {
    if (!navigator.geolocation) {
      toast.error("المتصفح لا يدعم تحديد الموقع");
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const currentPos = [pos.coords.latitude, pos.coords.longitude];
        setPosition(currentPos);
        fetchAddress(currentPos[0], currentPos[1]);

        if (mapRef.current) {
          mapRef.current.flyTo(currentPos, 12, { duration: 2 });
        }
      },
      (err) => {
        console.error(err);
        toast.error("لم يتم السماح بالوصول للموقع");
      }
    );
  }, []);

  function FlyToPosition({ position }) {
    const map = useMap();

    useEffect(() => {
      if (position) {
        map.flyTo(position, 14, { animate: true, duration: 1.5 });
      }
    }, [position, map]);

    return null;
  }

  return (
    <div className="w-full space-y-3">
      <div className="relative w-full">
        <input
          type="text"
          placeholder={translate?.enterAddress}
          translate="no"
          value={searchText}
          onChange={(e) => {
            setSearchText(e.target.value);
            searchLocation(e.target.value);
          }}
          className="w-full p-2 border outline-none rounded-md text-custom12"
        />

        {loadingSearch && (
          <div className="absolute bg-white border w-full p-2 text-sm">
            {translate?.loading}
          </div>
        )}

        {suggestions.length > 0 && (
          <div className="absolute bg-white border w-full max-h-48 overflow-y-auto z-[99999999]">
            {suggestions.map((item, idx) => (
              <div
                key={idx}
                onClick={() => handleSelectSuggestion(item)}
                className="p-2 hover:bg-gray-100 cursor-pointer text-sm notranslate"
              >
                {item.display_name}
              </div>
            ))}
          </div>
        )}
      </div>

      <p className="text-sm text-gray-600">
        📍 {translate?.address} :
        <br />
        <strong>{address || "لم يتم الاختيار بعد"}</strong>
      </p>

      <div className="w-full h-96 rounded-md overflow-hidden border">
        {position && (
          <MapContainer
            center={position}
            zoom={12}
            style={{ height: "100%", width: "100%" }}
          >
            <TileLayer
              attribution="&copy; OpenStreetMap contributors"
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />

            <Marker position={position}>
              <Popup>{address || "اختر موقعًا على الخريطة"}</Popup>
            </Marker>

            <LocationSelector onChangePosition={handleChangePosition} />

            <FlyToPosition position={position} />
          </MapContainer>
        )}
      </div>
    </div>
  );
}
