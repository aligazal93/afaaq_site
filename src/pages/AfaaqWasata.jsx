import React from "react";
import AboutAfaaq from "./Afaaq-Wasata/Afaaq-Components/AboutAfaaq";
import Menu from "./Afaaq-Wasata/Menu";
import MainSlider from "../components/MainSlider";
import HowAfaaqWorking from "./Afaaq-Wasata/Afaaq-Components/HowAfaaqWorking";
import QuestionWasataPage from "./Afaaq-Wasata/Afaaq-Components/QuestionsWasata";
import BannerApp from "./Afaaq-Wasata/Afaaq-Components/Banner";
import WasataQuestions from "./Afaaq-Wasata/WasataQuestions";

export default function AfaaqWasata() {
  return (
    <>
      <MainSlider />
      <AboutAfaaq />
      <HowAfaaqWorking />
      <WasataQuestions />
    </>
  );
}
