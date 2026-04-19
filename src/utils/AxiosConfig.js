import axios from "axios";

export const BASE_URL = "https://cp-admin.afaqalsyola.com/api/";

const axiosApp = axios.create({
  baseURL: BASE_URL,
  headers: {
    Accept: "application/json",
  },
});

axiosApp.interceptors.request.use((config) => {
  const savedLanguage = localStorage.getItem("appLanguage") || "ar";
  config.headers["Content-Language"] = savedLanguage;
  return config;
});

export default axiosApp;
