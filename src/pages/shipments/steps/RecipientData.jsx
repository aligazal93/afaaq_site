import React, { useEffect, useRef, useState } from "react";
import { useSelector } from "react-redux";
import { MapContainer, Marker, Popup, TileLayer, useMap } from "react-leaflet";
import axiosApp from "../../../utils/AxiosConfig";

export default function RecipientData({ data, setData }) {
  const { items } = useSelector((state) => state.AppLanguage);
  const translate = items?.file_name;

  const [selectedCountry, setSelectedCountry] = useState("");
  const [selectedState, setSelectedState] = useState("");
  const [selectedCity, setSelectedCity] = useState("");
  const [cityObject, setCityObject] = useState(null);

  const [countries, setCountries] = useState([]);
  const [states, setStates] = useState([]);
  const [cities, setCities] = useState([]);

  const [loadingCountries, setLoadingCountries] = useState(false);
  const [loadingStates, setLoadingStates] = useState(false);
  const [loadingCities, setLoadingCities] = useState(false);

  const [shortAddress, setShortAddress] = useState(Array(8).fill(""));
  const [postalCode, setPostalCode] = useState(Array(5).fill(""));

  const [position, setPosition] = useState(null);
  const mapRef = useRef(null);

  /* ===== Map FlyTo ===== */
  function FlyToPosition({ position }) {
    const map = useMap();
    useEffect(() => {
      if (position) {
        map.flyTo(position, 14, { animate: true, duration: 1.5 });
      }
    }, [position, map]);
    return null;
  }

  /* ===== Fetch Functions ===== */
  const getAllCountries = async () => {
    setLoadingCountries(true);
    try {
      const res = await axiosApp.get("countries");
      setCountries(res.data.data.data || []);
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
      setStates(res.data.data.data || []);
      return res.data.data.data || [];
    } catch (err) {
      console.error(err);
      return [];
    } finally {
      setLoadingStates(false);
    }
  };

  const getCitiesByState = async (stateId) => {
    setLoadingCities(true);
    try {
      let allCities = [];
      let page = 1;
      let lastPage = 1;

      do {
        const res = await axiosApp.get("cities", {
          params: { state_id: stateId, page },
        });
        allCities.push(...res.data.data.data);
        lastPage = res.data.data.last_page;
        page++;
      } while (page <= lastPage);

      setCities(allCities);
      return allCities;
    } catch (err) {
      console.error("Cities Error:", err);
      return [];
    } finally {
      setLoadingCities(false);
    }
  };

  /* ===== Effects ===== */
  useEffect(() => {
    getAllCountries();
  }, []);

  useEffect(() => {
    if (selectedCountry) {
      getStatesByCountry(selectedCountry);
      setSelectedState("");
      setCities([]);
      setSelectedCity("");
      setCityObject(null);
    } else {
      setStates([]);
      setCities([]);
    }
  }, [selectedCountry]);

  useEffect(() => {
    if (selectedState) {
      getCitiesByState(selectedState);
      setSelectedCity("");
      setCityObject(null);
    } else {
      setCities([]);
    }
  }, [selectedState]);

  /* ===== Initialize Form & Map ===== */
  useEffect(() => {
    if (!countries.length) return;

    const init = async () => {
      // ===== Country =====
      if (data?.receiver_country) {
        const country = countries.find((c) => c.name === data.receiver_country);
        if (country) {
          setSelectedCountry(country.id);

          // ===== State =====
          const statesRes = await getStatesByCountry(country.id);
          if (data?.receiver_region) {
            const state = statesRes.find(
              (s) => s.name === data.receiver_region
            );
            if (state) {
              setSelectedState(state.id);

              // ===== City =====
              const citiesRes = await getCitiesByState(state.id);
              if (data?.receiver_city) {
                const city = citiesRes.find(
                  (c) => c.name === data.receiver_city
                );
                if (city) {
                  setSelectedCity(city.id);
                  setCityObject(city);
                  setPosition([Number(city.latitude), Number(city.longitude)]);
                  return; // كل حاجة جاهزة
                }
              }
            }
          }
        }
      }

      // ===== Default or Geolocation =====
      if (data?.receiver_latitude && data?.receiver_longitude) {
        setPosition([data.receiver_latitude, data.receiver_longitude]);
      } else if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
          (pos) => setPosition([pos.coords.latitude, pos.coords.longitude]),
          () => setPosition([24.7136, 46.6753])
        );
      } else {
        setPosition([24.7136, 46.6753]);
      }
    };

    init();
  }, [data, countries]);

  /* ===== Handlers ===== */
  const handleCityChange = (e) => {
    const cityId = e.target.value;
    setSelectedCity(cityId);

    const foundCity = cities.find((c) => Number(c.id) === Number(cityId));
    setCityObject(foundCity);

    if (foundCity) {
      const lat = Number(foundCity.latitude);
      const lng = Number(foundCity.longitude);
      setPosition([lat, lng]);
      mapRef.current?.setView([lat, lng], 14);

      setData({
        ...data,
        receiver_city: foundCity.name,
        receiver_latitude: lat,
        receiver_longitude: lng,
      });
    }
  };

  const handleShortAddressChange = (e, index) => {
    let value = e.target.value.toUpperCase();
    if (index < 4) value = value.replace(/[^A-Z]/g, "");
    else value = value.replace(/[^0-9]/g, "");

    const newAddress = [...shortAddress];
    newAddress[index] = value || "";
    setShortAddress(newAddress);
    setData({ ...data, receiver_short_address: newAddress.join("") });

    if (value && index < 7)
      document.getElementById(`short-${index + 1}`)?.focus();
  };

  const handleShortKeyDown = (e, index) => {
    if (e.key === "Backspace") {
      const newAddress = [...shortAddress];
      if (newAddress[index]) newAddress[index] = "";
      else if (index > 0)
        document.getElementById(`short-${index - 1}`)?.focus();
      setShortAddress(newAddress);
    }
  };

  const handlePostalCodeChange = (e, index) => {
    const value = e.target.value.replace(/[^0-9]/g, "");
    const newPostal = [...postalCode];
    newPostal[index] = value || "";
    setPostalCode(newPostal);
    setData({ ...data, receiver_postal_code: newPostal.join("") });
    if (value && index < postalCode.length - 1)
      document.getElementById(`postal-${index + 1}`)?.focus();
  };

  const handlePostalKeyDown = (e, index) => {
    if (e.key === "Backspace") {
      const newPostal = [...postalCode];
      if (newPostal[index]) newPostal[index] = "";
      else if (index > 0)
        document.getElementById(`postal-${index - 1}`)?.focus();
      setPostalCode(newPostal);
    }
  };

  return (
    <form className="grid grid-cols-12 gap-6">
      {/* الاسم */}
      <div className="col-span-4">
        <label className="block mb-2 font-[700] text-custom14">
          {translate?.fullName}
        </label>
        <input
          className="p-[10px] border border-grey rounded-[4px] w-full outline-none text-custom12"
          placeholder="ادخل الاسم"
          value={data.receiver_name || ""}
          onChange={(e) => setData({ ...data, receiver_name: e.target.value })}
        />
      </div>
      {/* الجوال */}
      <div className="col-span-4">
        <label className="block mb-2 font-[700] text-custom14">
          {translate?.phoneNumber}
        </label>
        <input
          className="p-[10px] border border-grey rounded-[4px] w-full outline-none text-custom12"
          placeholder="9665xxxxxxxxx"
          maxLength={12}
          value={data.receiver_mobile || ""}
          onChange={(e) =>
            setData({ ...data, receiver_mobile: e.target.value })
          }
        />
      </div>
      {/* الايميل */}
      <div className="col-span-4">
        <label className="block mb-2 font-[700] text-custom14">
          {translate?.emailAddress}
        </label>
        <input
          className="p-[10px] border border-grey rounded-[4px] w-full outline-none text-custom12"
          value={data.receiver_email || ""}
          onChange={(e) => setData({ ...data, receiver_email: e.target.value })}
        />
      </div>

      {/* الدولة */}
      <div className="col-span-4">
        <label className="block text-custom12 font-[500] text-secondary">
          {translate?.country}
        </label>
        <select
          value={selectedCountry}
          onChange={(e) => {
            const countryId = e.target.value;
            setSelectedCountry(countryId);
            const foundCountry = countries.find(
              (c) => Number(c.id) === Number(countryId)
            );
            setData({ ...data, receiver_country: foundCountry?.name || "" });
          }}
          className="mt-1 block text-custom12 font-[500] text-secondary w-full border border-gray-300 rounded-md p-2 outline-none"
        >
          <option value="">
            {loadingCountries ? translate?.loading : translate?.stateSelect}
          </option>
          {countries.map((c) => (
            <option key={c.id} value={c.id}>
              {items?.code === "ar"
                ? c.translations?.[0]?.name || c.name
                : c.name}
            </option>
          ))}
        </select>
      </div>

      {/* المنطقة */}
      <div className="col-span-4">
        <label className="block text-custom12 font-[500] text-secondary">
          {translate?.areaSelect}
        </label>
        <select
          value={selectedState}
          onChange={(e) => {
            const stateId = e.target.value;
            setSelectedState(stateId);
            const foundState = states.find(
              (s) => Number(s.id) === Number(stateId)
            );
            setData({ ...data, receiver_region: foundState?.name || "" });
          }}
          disabled={!selectedCountry}
          className="mt-1 block text-custom12 font-[500] text-secondary w-full border border-gray-300 rounded-md p-2 outline-none"
        >
          <option value="">
            {loadingStates
              ? translate?.loading
              : selectedCountry
              ? translate?.state
              : translate?.selectState}
          </option>
          {states.map((s) => (
            <option key={s.id} value={s.id}>
              {items?.code === "ar"
                ? s.translations?.[0]?.name || s.name
                : s.name}
            </option>
          ))}
        </select>
      </div>

      {/* المدينة */}
      <div className="col-span-4">
        <label className="block text-custom12 font-[500] text-secondary">
          {translate?.city}
        </label>
        <select
          value={selectedCity}
          onChange={handleCityChange}
          disabled={!selectedState}
          className="mt-1 block text-custom12 font-[500] text-secondary w-full border border-gray-300 rounded-md p-2 outline-none"
        >
          <option value="">
            {loadingCities
              ? translate?.loading
              : selectedState
              ? translate?.city
              : translate?.selectCity}
          </option>
          {cities.map((c) => (
            <option key={c.id} value={c.id}>
              {items?.code === "ar"
                ? c.translations?.[0]?.name || c.name
                : c.name}
            </option>
          ))}
        </select>
      </div>

      {/* Short Address */}
      <div className="col-span-12">
        <label className="block mb-2 font-[700] text-custom14">
          {translate?.national_address_title}
        </label>
        <div className="flex gap-2 justify-end" dir="ltr">
          {shortAddress.map((_, index) => (
            <input
              key={index}
              id={`short-${index}`}
              type="text"
              translate="no"
              value={
                data.receiver_short_address
                  ? data.receiver_short_address[index] || ""
                  : ""
              }
              maxLength={1}
              dir="ltr"
              onChange={(e) => handleShortAddressChange(e, index)}
              onKeyDown={(e) => handleShortKeyDown(e, index)}
              className="w-10 h-12 text-center text-primary font-[700] border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
            />
          ))}
        </div>
      </div>

      {/* Postal Code */}
      <div className="col-span-12">
        <label className="text-custom14 mt-[10px] font-[500] text-secondary mb-2 block">
          {translate?.postal_code}
        </label>
        <div className="flex gap-2 justify-end mb-4" dir="ltr">
          {postalCode.map((_, index) => (
            <input
              key={index}
              id={`postal-${index}`}
              type="text"
              value={
                data.receiver_postal_code
                  ? data.receiver_postal_code[index] || ""
                  : ""
              }
              maxLength={1}
              dir="ltr"
              onChange={(e) => handlePostalCodeChange(e, index)}
              onKeyDown={(e) => handlePostalKeyDown(e, index)}
              className="w-10 h-12 text-center text-primary font-[500] border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
            />
          ))}
        </div>
      </div>

      {/* Address */}
      <div className="col-span-12">
        <label className="block text-custom12 font-[500] text-secondary mb-2">
          {translate?.address}
        </label>
        <input
          value={data.receiver_address || ""}
          onChange={(e) =>
            setData({ ...data, receiver_address: e.target.value })
          }
          placeholder={translate?.ENTER_ADDRESS}
          className="w-full p-[10px] text-custom16 outline-none border border-grey"
        />
      </div>

      {/* Map */}
      <div className="col-span-12 h-[350px] rounded-md overflow-hidden">
        {position && (
          <MapContainer
            center={position}
            zoom={14}
            style={{ height: "100%", width: "100%" }}
            whenCreated={(map) => (mapRef.current = map)}
          >
            <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
            <Marker position={position}>
              <Popup>موقعك الحالي</Popup>
            </Marker>
            <FlyToPosition position={position} />
          </MapContainer>
        )}
      </div>
    </form>
  );
}
