import React, { useEffect } from "react";
import { Link, Outlet } from "react-router-dom";
import Header from "../components/Header";
import Footer from "../components/Footer";
import ScrollToTop from "../components/ScrollToTop";
import { useSelector } from "react-redux";
export const Layout = () => {
  const settings = useSelector((state) => state.settings.items);

  useEffect(() => {
    if (settings?.company_name) {
      document.title = settings.company_name;
    }
  }, [settings?.company_name]);
  return (
    <>
      <ScrollToTop />
      <Header />
      <main>
        <Outlet />
      </main>
      <Footer />
    </>
  );
};
