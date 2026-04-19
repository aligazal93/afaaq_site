import React, { useState, useEffect, useRef } from "react";
import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  useMapEvents,
  useMap,
} from "react-leaflet";
import L from "leaflet";
import axiosApp from "../../utils/AxiosConfig";
import { PiMapPinAreaBold } from "react-icons/pi";
import { MdMyLocation } from "react-icons/md";
import { FaTimes } from "react-icons/fa";
import { useTranslation } from "react-i18next";
import toast from "react-hot-toast";
import { useDispatch, useSelector } from "react-redux";
import { getLanguageFiles } from "../../slices/AppLanguage";

// =====================
// Leaflet Default Icon
// =====================
import iconRetinaUrl from "leaflet/dist/images/marker-icon-2x.png";
import iconUrl from "leaflet/dist/images/marker-icon.png";
import shadowUrl from "leaflet/dist/images/marker-shadow.png";

const DefaultIcon = L.icon({
  iconRetinaUrl,
  iconUrl,
  shadowUrl,
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
});
L.Marker.prototype.options.icon = DefaultIcon;

// =====================
// Modal Component
// =====================
function Modal({ visible, onClose, onConfirm }) {
  const { t } = useTranslation();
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

  const { items } = useSelector((state) => state.AppLanguage);
  const translate = items?.file_name;

  // Load countries when modal visible
  useEffect(() => {
    if (!visible) return;
    setLoadingCountries(true);
    axiosApp
      .get("countries")
      .then((res) => setCountries(res.data.data.data || []))
      .catch(console.error)
      .finally(() => setLoadingCountries(false));
  }, [visible]);

  // Load states when country changes
  useEffect(() => {
    if (!selectedCountry) return setStates([]);
    setLoadingStates(true);
    axiosApp
      .get("states", { params: { country_id: selectedCountry } })
      .then((res) => setStates(res.data.data.data || []))
      .catch(console.error)
      .finally(() => {
        setLoadingStates(false);
        setSelectedState("");
        setCities([]);
        setSelectedCity("");
        setCityObject(null);
      });
  }, [selectedCountry]);

  // Load cities when state changes
  useEffect(() => {
    if (!selectedState) return setCities([]);
    setLoadingCities(true);
    (async () => {
      let allCities = [];
      let page = 1;
      let lastPage = 1;
      do {
        const res = await axiosApp.get("cities", {
          params: { state_id: selectedState, page },
        });
        allCities.push(...res.data.data.data);
        lastPage = res.data.data.last_page;
        page++;
      } while (page <= lastPage);
      setCities(allCities);
      setLoadingCities(false);
      setSelectedCity("");
      setCityObject(null);
    })();
  }, [selectedState]);

  const handleCityChange = (e) => {
    const cityId = e.target.value;
    setSelectedCity(cityId);
    setCityObject(cities.find((c) => Number(c.id) === Number(cityId)));
  };

  const handleConfirm = () => {
    if (!selectedCity || !cityObject) {
      toast.error("برجاء اختيار المدينة");
      return;
    }
    const countryObj = countries.find(
      (c) => Number(c.id) === Number(selectedCountry)
    );
    const stateObj = states.find((s) => Number(s.id) === Number(selectedState));
    const cityName = cityObject?.name;
    onConfirm({
      lat: cityObject?.latitude || null,
      lng: cityObject?.longitude || null,
      country: countryObj?.name || "",
      state: stateObj?.name || "",
      city: cityName || "",
      region_name: stateObj?.name || "",
      address: `${cityName || ""}, ${stateObj?.name || ""}, ${
        countryObj?.name || ""
      }`,
    });
    onClose();
  };

  if (!visible) return null;

  return (
    <div
      className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-[9999999]"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-lg p-6 w-full max-w-md relative"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          className="absolute top-3 left-3 text-gray-500 hover:text-gray-700"
          onClick={onClose}
        >
          <FaTimes />
        </button>

        {/* Country / State / City Selectors */}
        <div className="flex flex-col space-y-4">
          {/* Country */}
          <div>
            <label className="text-custom14 text-secondary font-[700]">
              {translate?.country}
            </label>
            <select
              value={selectedCountry}
              onChange={(e) => setSelectedCountry(e.target.value)}
              className="w-full border rounded-md p-2 text-custom12 font-[700]"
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

          {/* State */}
          <div>
            <label className="text-custom14 text-secondary font-[700]">
              {translate?.areaSelect}
            </label>
            <select
              value={selectedState}
              onChange={(e) => setSelectedState(e.target.value)}
              disabled={!selectedCountry}
              className="w-full border rounded-md p-2 text-custom12 font-[700]"
            >
              <option value="">
                {loadingStates ? translate?.loading : translate?.selectState}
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

          {/* City */}
          <div>
            <label className="text-custom14 text-secondary font-[700]">
              {translate?.city}
            </label>
            <select
              value={selectedCity}
              onChange={handleCityChange}
              disabled={!selectedState}
              className="w-full border rounded-md p-2 text-custom12 font-[700]"
            >
              <option value="">
                {loadingCities ? translate?.loading : translate?.selectCity}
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

          <div className="flex justify-between mt-4">
            <button
              onClick={onClose}
              className="px-6 py-2 bg-secondary text-white rounded-md text-custom14 font-[700]"
            >
              {translate?.cancel}
            </button>
            <button
              onClick={handleConfirm}
              disabled={!selectedCity}
              className="px-6 py-2 bg-primary text-white rounded-md text-custom14 font-[700]"
            >
              {translate?.confirm}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// =====================
// Map Helpers
// =====================
function ChangeMapView({ center }) {
  const map = useMap();
  useEffect(() => {
    map.flyTo(center, map.getZoom(), { duration: 2 });
  }, [center, map]);
  return null;
}

function LocationSelector({ onChangePosition }) {
  useMapEvents({
    click(e) {
      onChangePosition([e.latlng.lat, e.latlng.lng]);
    },
  });
  return null;
}

// =====================
// Main Component
// =====================
export default function ChooseLocation({ onLocationChange, product }) {
  const dispatch = useDispatch();
  const { items } = useSelector((state) => state.AppLanguage);
  const translate = items?.file_name;
  const settings = useSelector((state) => state.settings.items);

  const [position, setPosition] = useState(null);
  const [address, setAddress] = useState("");
  const [cityName, setCityName] = useState("");
  const [modalVisible, setModalVisible] = useState(false);
  const mapRef = useRef(null);

  useEffect(() => {
    dispatch(getLanguageFiles());
  }, [dispatch]);

  useEffect(() => {
    if (product?.latitude && product?.longitude) {
      setPosition([
        parseFloat(product.latitude),
        parseFloat(product.longitude),
      ]);
      setAddress(product.address || "");
      setCityName(product.city || "");
    } else if (settings?.default_latitude && settings?.default_longitude) {
      setPosition([
        parseFloat(settings.default_latitude),
        parseFloat(settings.default_longitude),
      ]);
    }
  }, [settings, product]);

  const handleChangePosition = async (newPos) => {
    setPosition(newPos);
    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=json&lat=${newPos[0]}&lon=${newPos[1]}`
      );
      const data = await res.json();
      setAddress(data.display_name || "");
      const city =
        data.address?.city || data.address?.town || data.address?.village || "";
      setCityName(city);
      onLocationChange({
        lat: newPos[0],
        lng: newPos[1],
        address: data.display_name || "",
        city,
        region_name: data.address?.state || "",
      });
    } catch (err) {
      console.error(err);
    }
  };

  const handleGeoLocation = () => {
    if (!navigator.geolocation)
      return toast.error("المتصفح لا يدعم تحديد الموقع الجغرافي.");
    navigator.geolocation.getCurrentPosition((pos) => {
      const newPos = [pos.coords.latitude, pos.coords.longitude];
      handleChangePosition(newPos);
      mapRef.current?.flyTo(newPos, 10, { duration: 2 });
    });
  };

  return (
    <div className="flex flex-col space-y-4">
      <Modal
        visible={modalVisible}
        onClose={() => setModalVisible(false)}
        onConfirm={(locationData) => {
          setPosition([locationData.lat, locationData.lng]);
          setAddress(locationData.address);
          setCityName(locationData.city);
          onLocationChange(locationData);
          setModalVisible(false);
        }}
      />

      {/* Current Address Display */}
      <div className="flex items-center justify-between bg-gray-100 p-4 rounded-md">
        <div className="flex items-center gap-4">
          <PiMapPinAreaBold className="text-xl text-red-500" />
          <div>
            <h4 className="text-custom14 font-[500]">
              {translate?.address || "العنوان"}
            </h4>
            <p className="text-custom14 font-[700]">
              {address || product?.address || ""}
            </p>
          </div>
        </div>
        <button
          onClick={handleGeoLocation}
          className="flex items-center gap-2 px-3 py-2 bg-primary text-white rounded-md"
        >
          <MdMyLocation /> {translate?.locateMe || "تحديد موقعي"}
        </button>
      </div>

      {/* Map */}
      <div
        className="w-full rounded-md overflow-hidden"
        style={{ aspectRatio: "16/9" }}
      >
        {position && (
          <MapContainer
            center={position}
            zoom={10}
            scrollWheelZoom
            whenCreated={(mapInstance) => (mapRef.current = mapInstance)}
            style={{ width: "100%", height: "100%" }}
          >
            <TileLayer
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              attribution="&copy; OpenStreetMap contributors"
            />
            <Marker position={position}>
              <Popup>{address || product?.address || ""}</Popup>
            </Marker>
            <LocationSelector onChangePosition={handleChangePosition} />
          </MapContainer>
        )}
      </div>

      {/* Manual Add */}
      <div className="flex flex-col items-center space-y-2">
        <h5 className="text-custom16 font-[700]">{translate?.or || "أو"}</h5>
        <button
          onClick={() => setModalVisible(true)}
          className="px-10 py-3 bg-secondary text-white rounded-md hover:bg-primary duration-300 text-custom14 font-[700]"
        >
          {translate?.manuAddAddress || "أدخل العنوان يدويًا"}
        </button>
      </div>
    </div>
  );
}
