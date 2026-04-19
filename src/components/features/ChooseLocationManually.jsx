import React, { useEffect, useState } from "react";
import axiosApp from "../../utils/AxiosConfig";
import { useDispatch, useSelector } from "react-redux";
import { setLocationData } from "../../slices/Location";
import { useTranslation } from "react-i18next";
import { getLanguageFiles } from "../../slices/AppLanguage";
import Select from "react-select";

export default function ChooseLocationManually({ onLocationSelect, onClose }) {
  const [countries, setCountries] = useState([]);
  const [states, setStates] = useState([]);
  const [cities, setCities] = useState([]);
  const { t } = useTranslation();
  const { items } = useSelector((state) => state.AppLanguage);
  const translate = items?.file_name;
  const [loadingCountries, setLoadingCountries] = useState(true);
  const [loadingStates, setLoadingStates] = useState(false);
  const [loadingCities, setLoadingCities] = useState(false);

  const [selectedCountry, setSelectedCountry] = useState("");
  const [selectedState, setSelectedState] = useState("");
  const [selectedCity, setSelectedCity] = useState("");
  const [latLng, setLatLng] = useState({ lat: "", lng: "" });
  const dispatch = useDispatch();
  const handleChange = (city, country, lat, lng) => {
    dispatch(
      setLocationData({
        city,
        country,
        lat,
        lng,
      })
    );
    if (onLocationSelect) {
      onLocationSelect({ lat, lng });
    }

    if (onClose) {
      onClose();
    }
  };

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
    dispatch(getLanguageFiles());
  }, [dispatch]);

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
    <div className="mt-4">
      <div className="grid grid-cols-12 gap-4">
        {/* Country */}
        <div className="col-span-12 md:col-span-4">
          <label className="block text-custom12 text-secondary font-[500] mb-1">
            {translate?.stateSelect}
          </label>

          <Select
            value={
              countries
                .map((c) => ({ value: c.id, label: c.name }))
                .find((option) => option.value === selectedCountry) || null
            }
            onChange={(option) => setSelectedCountry(option?.value || "")}
            options={countries.map((c) => ({ value: c.id, label: c.name }))}
            placeholder={translate?.selectCountry}
            className="text-custom10"
          />
        </div>

        {/* State */}
        <div className="col-span-12 md:col-span-4">
          <label className="block text-custom12 text-secondary font-[500] mb-1">
            {translate?.citySelect}
          </label>

          <Select
            value={
              states
                .map((s) => ({ value: s.id, label: s.name }))
                .find((option) => option.value === selectedState) || null
            }
            onChange={(option) => setSelectedState(option?.value || "")}
            options={states.map((s) => ({ value: s.id, label: s.name }))}
            placeholder={
              selectedCountry ? translate?.citySelect : translate?.selectState
            }
            isDisabled={!selectedCountry}
            className="text-custom10"
          />
        </div>

        {/* City */}
        <div className="col-span-12 md:col-span-4">
          <label className="block text-custom12 text-secondary font-[500] mb-1">
            {translate?.areaSelect}
          </label>

          <Select
            value={
              cities
                .map((c) => ({ value: c.id, label: c.name }))
                .find((option) => option.value === selectedCity) || null
            }
            onChange={(option) => {
              const cityId = option?.value || "";
              setSelectedCity(cityId);

              const cityData = cities.find((c) => c.id === parseInt(cityId));

              if (cityData) {
                const coords = {
                  lat: cityData.latitude,
                  lng: cityData.longitude,
                };
                setLatLng(coords);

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
                if (onClose) {
                  onClose();
                  window.location.reload();
                }
              }
            }}
            options={cities.map((c) => ({ value: c.id, label: c.name }))}
            placeholder={
              selectedState ? translate.selectCity : translate.selectArea
            }
            isDisabled={!selectedState}
            className="text-custom10"
          />
        </div>
      </div>
    </div>
  );
}
