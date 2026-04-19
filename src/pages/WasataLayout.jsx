import React from "react";
import { Link, Outlet } from "react-router-dom";
import ScrollToTop from "../components/ScrollToTop";
import Header from "../components/Header";
import Footer from "../components/Footer";
import Banner from "./Afaaq-Wasata/Afaaq-Components/Banner";
import Menu from "./Afaaq-Wasata/Menu";
import { useSelector } from "react-redux";
import { Helmet } from "react-helmet-async";
export const WasataLayout = () => {
  const settings = useSelector((state) => state.settings.items);
  const { items } = useSelector((state) => state.AppLanguage);
  const translate = items?.file_name;
  return (
    <>
      <Helmet>
        <title> أفاق للوساطة </title>
        <meta name="description" content={`تعرف على ${settings.site_name}`} />
        <link rel="icon" type="image/png" href={settings.favicon_icon} />
      </Helmet>
      <Header />
      <Menu />
      <ScrollToTop />
      <Outlet />
      <Banner />
      <Footer />
    </>
  );
};
