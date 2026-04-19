import React, { useEffect, useState } from "react";
import axiosApp from "../../utils/AxiosConfig";
import { useDispatch } from "react-redux";
import { setLocationData } from "../../slices/Location";
import { useTranslation } from "react-i18next";
import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
import "leaflet/dist/leaflet.css";

export default function AddLocationManually({ onLocationSelect, onClose }) {
  const [countries, setCountries] = useState([]);
  const [states, setStates] = useState([]);
  const [cities, setCities] = useState([]);
  const { t } = useTranslation();

  const [loadingCountries, setLoadingCountries] = useState(true);
  const [loadingStates, setLoadingStates] = useState(false);
  const [loadingCities, setLoadingCities] = useState(false);

  const [selectedCountry, setSelectedCountry] = useState("");
  const [selectedState, setSelectedState] = useState("");
  const [selectedCity, setSelectedCity] = useState("");
  const [latLng, setLatLng] = useState(null);
  const [showMap, setShowMap] = useState(false);
  const dispatch = useDispatch();

  const getAllCountries = async () => {
    try {
      const res = await axiosApp.get("countries");
      setCountries(res.data.data.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingCountries(false);
    }
  };

  function SmoothPan({ coords }) {
    const map = useMap();
    useEffect(() => {
      if (coords) {
        map.flyTo([coords.lat, coords.lng], 14, { duration: 1.5 });
      }
    }, [coords]);
    return null;
  }

  const getStatesByCountry = async (countryId) => {
    setLoadingStates(true);
    try {
      const res = await axiosApp.get("states", {
        params: { country_id: countryId },
      });
      setStates(res.data.data.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingStates(false);
    }
  };

  const getCitiesByState = async (stateId) => {
    setLoadingCities(true);
    try {
      const res = await axiosApp.get("cities", {
        params: { state_id: stateId },
      });
      setCities(res.data.data.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingCities(false);
    }
  };

  useEffect(() => {
    getAllCountries();
  }, []);

  useEffect(() => {
    if (selectedCountry) {
      getStatesByCountry(selectedCountry);
      setSelectedState("");
      setCities([]);
      setSelectedCity("");
    } else {
      setStates([]);
      setCities([]);
    }
  }, [selectedCountry]);

  useEffect(() => {
    if (selectedState) {
      getCitiesByState(selectedState);
      setSelectedCity("");
    } else {
      setCities([]);
    }
  }, [selectedState]);

  return (
    <div className="chooseLocationManually">
      <div className="col-md-4 col-sm-4 col-xs-12">
        <label> {t("selectCountry")} </label>
        <select
          value={selectedCountry}
          onChange={(e) => setSelectedCountry(e.target.value)}
        >
          <option value=""> {t("selectCountry")} </option>
          {countries.map((country) => (
            <option key={country.id} value={country.id}>
              {country.name}
            </option>
          ))}
        </select>
      </div>

      <div className="col-md-4 col-sm-4 col-xs-12">
        <label> {t("selectRegion")} </label>
        <select
          value={selectedState}
          onChange={(e) => setSelectedState(e.target.value)}
          disabled={!selectedCountry}
        >
          <option value="">
            {selectedCountry ? t("selectRegion") : t("selectCountryFirst")}
          </option>
          {states.map((state) => (
            <option key={state.id} value={state.id}>
              {state.name}
            </option>
          ))}
        </select>
      </div>

      {/* اختيار المدينة */}
      <div className="col-md-4 col-sm-4 col-xs-12">
        <label> {t("selectCity")} </label>
        <select
          value={selectedCity}
          onChange={(e) => {
            const cityId = e.target.value;
            setSelectedCity(cityId);
            const cityData = cities.find((c) => c.id === parseInt(cityId));
            if (cityData) {
              const coords = {
                lat: cityData.latitude,
                lng: cityData.longitude,
              };
              setLatLng(coords);
              setShowMap(true);

              dispatch(
                setLocationData({
                  city: cityData.name,
                  country:
                    countries.find((c) => c.id === parseInt(selectedCountry))
                      ?.name || "",
                  latitude: cityData.latitude,
                  longitude: cityData.longitude,
                })
              );
              if (onLocationSelect) onLocationSelect(coords);
            }
          }}
          disabled={!selectedState}
        >
          <option value="">
            {selectedState ? t("selectCity") : t("selectCityFirst")}
          </option>
          {cities.map((city) => (
            <option key={city.id} value={city.id}>
              {city.name}
            </option>
          ))}
        </select>
      </div>

      {showMap && latLng && (
        <div style={{ marginTop: "20px", height: "400px" }}>
          <MapContainer
            center={[30.0444, 31.2357]}
            zoom={10}
            style={{ height: "400px", width: "100%" }}
          >
            <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
            <Marker position={[latLng.lat, latLng.lng]} />
            <SmoothPan coords={latLng} /> {/* 👈 بدل coords حطينا latLng */}
          </MapContainer>
        </div>
      )}
    </div>
  );
}
