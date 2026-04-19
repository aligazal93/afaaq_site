import React from "react";
import Header from "../../components/Header";
import ScrollToTop from "../../components/ScrollToTop";
import Footer from "../../components/Footer";
import { Outlet } from "react-router-dom";
export const ShipmentLayout = () => {
  return (
    <>
      <Header />
      <ScrollToTop />
      <Outlet />
      <Footer />
    </>
  );
};
