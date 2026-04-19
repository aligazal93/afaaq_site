import React, { useState } from "react";
import { FaGlobeAfrica, FaMapMarkerAlt } from "react-icons/fa";
import { motion } from "framer-motion";
import { IoSearch } from "react-icons/io5";
import { MdMyLocation } from "react-icons/md";
import Intro1 from "../../assets/images/intro1.png";
import Intro2 from "../../assets/images/intro2.png";
import Intro3 from "../../assets/images/intro3.png";
import Intro4 from "../../assets/images/intro4.png";
import Intro5 from "../../assets/images/intro5.png";
import Intro6 from "../../assets/images/intro6.png";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import axiosApp from "../../utils/AxiosConfig";
import { useDispatch } from "react-redux";
import { setLocationData } from "../../slices/Location";
import LoadingCard from "../../components/LoadingCard";
import toast from "react-hot-toast";
import { param } from "framer-motion/client";

export default function IntroSection() {
  const dispatch = useDispatch();

  const floatAnimation = {
    y: [0, -15, 0],
    transition: {
      duration: 5,
      repeat: Infinity,
      repeatType: "mirror",
      ease: "easeInOut",
    },
  };
  const { t } = useTranslation();

  const [location, setLocation] = useState(null);
  const [error, setError] = useState("");
  const [address, setAddress] = useState(null);
  const [loading, setLoading] = useState(false);
  const [locationInput, setLocationInput] = useState("");
  const [suggestions, setSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);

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

  const handleSuggestionClick = (prediction) => {
    const city = prediction.structured_formatting?.main_text || "";
    const country = prediction.structured_formatting?.secondary_text || "";

    setLocationInput(prediction.description);
    setSuggestions([]);
    setShowSuggestions(false);

    localStorage.setItem("city", city);
    localStorage.setItem("country", country);
    dispatch(setLocationData({ city, country }));
    setAddress({ city, country });

    toast.success("تم تحديد الموقع بنجاح");
  };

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

  const handleSearchLocation = async () => {
    try {
      const params = { search: locationInput };
      const response = await axiosApp.get("get-location", { params });
      const predictions = response?.data?.data?.predictions;

      if (predictions?.length) {
        const { city, country } = extractFromPredictions(predictions);

        if (city && country) {
          localStorage.setItem("city", city);
          localStorage.setItem("country", country);
          dispatch(setLocationData({ city, country }));
          setAddress({ city, country });
          toast.success(response.data.message);
        } else {
          setError("لم يتم العثور على المدينة أو الدولة.");
        }
      } else {
        setError("لم يتم العثور على نتائج للموقع.");
      }
    } catch (err) {
      console.error("Error in search:", err);
      setError("حدث خطأ أثناء محاولة البحث.");
    } finally {
      setLoading(false);
    }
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

      const params = { lat: latitude, lng: longitude };
      const response = await axiosApp.get("get-location", { params });
      const results = response?.data?.data?.results;

      if (results?.length) {
        const { city, country } = extractFromResults(results);

        if (city && country) {
          localStorage.setItem("city", city);
          localStorage.setItem("country", country);
          dispatch(setLocationData({ city, country }));
          setAddress({ city, country });
          toast.success(response.data.message);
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

  return (
    <div className="introPage">
      <div className="container-fluid">
        <div className="row">
          <div className="col-md-12 col-sm-12 col-xs-12">
            <div className="rightPics">
              <motion.img
                src={Intro1}
                className="pic1"
                animate={floatAnimation}
              />
              <motion.img
                src={Intro2}
                className="pic2"
                animate={floatAnimation}
                transition={{ duration: 3, delay: 0.5, repeat: Infinity }}
              />
              <motion.img
                src={Intro3}
                className="pic3"
                animate={floatAnimation}
                transition={{ duration: 3, delay: 1, repeat: Infinity }}
              />
            </div>
            <div className="content">
              <h4> {t("buySell")} </h4>
              <h5> {t("anythingYouWant")} </h5>
              <p>{t("discoverPossibilities")}</p>
              <form>
                <div className="mainSearch">
                  <div className="inputText">
                    <FaMapMarkerAlt />
                    <input
                      type="text"
                      value={locationInput}
                      onChange={handleInputChange}
                      placeholder={t("enterLocation")}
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
                  </div>
                  {/* <div className="searchButton">
                    <button type='button' onClick={handleGetLocation}>
                      <IoSearch />
                      {t("search")}
                    </button>
                  </div> */}
                </div>
              </form>
              <div className="finish">
                <Link to="/"> {t("skipAndStart")} </Link>
              </div>
            </div>
            <div className="leftPics">
              <motion.img
                src={Intro4}
                className="pic4"
                animate={floatAnimation}
              />
              <motion.img
                src={Intro5}
                className="pic5"
                animate={floatAnimation}
                transition={{ duration: 3, delay: 0.5, repeat: Infinity }}
              />
              <motion.img
                src={Intro6}
                className="pic6"
                animate={floatAnimation}
                transition={{ duration: 3, delay: 1, repeat: Infinity }}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
