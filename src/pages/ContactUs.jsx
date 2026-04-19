import React, { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { BiEnvelope, BiPhoneCall } from "react-icons/bi";

import { useDispatch, useSelector } from "react-redux";
import { MapContainer, TileLayer, Marker } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import { useLocation, useNavigate } from "react-router-dom";
import axiosApp from "../utils/AxiosConfig";
import LoadingCard from "../components/LoadingCard";
import toast from "react-hot-toast";
import { getLanguageFiles } from "../slices/AppLanguage";
import MainBreadcrumb from "../components/MainBreadcrumb";
import { Helmet } from "react-helmet-async";
import { FaSnapchatGhost, FaTiktok } from "react-icons/fa";
import { FaXTwitter } from "react-icons/fa6";

export default function ContactUs() {
  const settings = useSelector((state) => state.settings.items);
  const dispatch = useDispatch();
  const { t } = useTranslation();
  const location = useLocation();
  const isWasata = location.pathname.startsWith("/wasata");
  const [isLoading, setIsLoading] = useState(false);
  const [contactData, setContactData] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
  });
  const navigate = useNavigate();
  const { items } = useSelector((state) => state.AppLanguage);
  const translate = items?.file_name;

  useEffect(() => {
    dispatch(getLanguageFiles());
  }, [dispatch]);

  const lat = parseFloat(settings?.default_latitude);
  const lng = parseFloat(settings?.default_longitude);
  const hasPosition = lat && lng && !isNaN(lat) && !isNaN(lng);
  const position = hasPosition ? [lat, lng] : null;

  if (!settings?.default_latitude || !settings?.default_longitude) {
    return <LoadingCard />;
  }

  const handleSubmit = (e) => {
    e.preventDefault();
    contactUs(contactData);
  };

  const handleChange = (e) => {
    setContactData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const contactUs = async (data) => {
    setIsLoading(true);
    try {
      const response = await axiosApp.post("contact-us", data);
      if (!response.data.error) {
        toast.success(response.data.message);
        navigate("/");
      } else {
        toast.error(response.data.message);
      }
    } catch (error) {
      toast.error(error.response?.message || "Error");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      <Helmet>
        <title>{translate?.contactUs}</title>
        <meta name="description" content={`تواصل مع ${settings.site_name}`} />
        <link rel="icon" type="image/png" href={settings.favicon_icon} />
      </Helmet>

      <MainBreadcrumb />
      <div className="py-10 bg-gray-50">
        <div className="container mx-auto px-4">
          <div className="flex flex-col md:flex-row gap-8">
            {/* Contact Form */}
            <div className="md:w-2/3 bg-white p-6 rounded-lg shadow-md">
              <h2 className="text-custom16 font-[700] mb-2">
                {translate?.contactUs}
              </h2>
              <p className="mb-6 text-custom14 text-gray-600">
                {translate?.contactIntro}
              </p>
              <form
                onSubmit={handleSubmit}
                className="grid grid-cols-1 md:grid-cols-2 gap-4"
              >
                <div className="flex flex-col">
                  <label className="mb-1 text-custom14 font-medium">
                    {translate?.name}
                  </label>
                  <input
                    type="text"
                    name="name"
                    onChange={handleChange}
                    placeholder={translate?.enterName}
                    className="border border-gray-300 text-custom14 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-orange-400"
                  />
                </div>
                <div className="flex flex-col">
                  <label className="mb-1 text-custom14 font-medium">
                    {translate?.email}
                  </label>
                  <input
                    type="text"
                    name="email"
                    onChange={handleChange}
                    placeholder={translate?.enterEmail}
                    className="border text-custom14 border-gray-300 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-orange-400"
                  />
                </div>
                <div className="flex flex-col md:col-span-2">
                  <label className="mb-1 text-custom14 font-medium">
                    {translate?.subject}
                  </label>
                  <input
                    type="text"
                    name="subject"
                    onChange={handleChange}
                    placeholder={translate?.enterSubject}
                    className="border border-gray-300 text-custom14 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-orange-400"
                  />
                </div>
                <div className="flex flex-col md:col-span-2">
                  <label className="mb-1 text-custom14 font-medium">
                    {translate?.message}
                  </label>
                  <textarea
                    name="message"
                    onChange={handleChange}
                    placeholder={translate?.enterMessage}
                    className="border border-gray-300 text-custom14 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-orange-400 h-32 resize-none"
                  ></textarea>
                </div>
                <div className="md:col-span-2">
                  <button
                    type="submit"
                    disabled={isLoading}
                    className="w-full bg-primary hover:bg-secondary text-white font-semibold py-2 px-4 rounded transition"
                  >
                    {isLoading ? translate?.sending : translate?.submit}
                  </button>
                </div>
              </form>
            </div>

            {/* Contact Info */}
            <div className="md:w-1/3 bg-white p-6 rounded-lg shadow-md space-y-6">
              <h3 className="text-custom18 font-semibold">
                {translate?.contactInfo}
              </h3>
              <ul className="space-y-2 text-gray-700">
                <li className="flex items-center gap-2 text-custom14">
                  <BiEnvelope className="text-orange-500 " />{" "}
                  {settings?.company_email}
                </li>
                <li className="flex items-center gap-2 text-custom14">
                  <BiPhoneCall className="text-orange-500" />{" "}
                  {settings?.company_tel1}
                </li>
              </ul>
              <h3 className="text-custom18 font-semibold">
                {translate?.socialMedia}
              </h3>
              <div className="flex gap-3 text-gray-600 text-xl">
                {settings?.facebook_link && (
                  <a
                    href={settings.facebook_link}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <FaTiktok className="text-primary" />
                  </a>
                )}
                {settings?.x_link && (
                  <a
                    href={settings.x_link}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <FaXTwitter className="text-primary" />
                  </a>
                )}
                {settings?.linkedin_link && (
                  <a
                    href={settings.linkedin_link}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <FaSnapchatGhost className="text-primary" />
                  </a>
                )}
              </div>

              {position && (
                <MapContainer
                  center={position}
                  zoom={8}
                  scrollWheelZoom={false}
                  className="w-full h-72 rounded"
                >
                  <TileLayer
                    attribution='&copy; <a href="https://www.openstreetmap.org/">OpenStreetMap</a>'
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                  />
                  <Marker position={position}></Marker>
                </MapContainer>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
