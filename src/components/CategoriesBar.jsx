import React, { useState } from "react";
import { useTranslation } from "react-i18next";
import { FaAngleDown, FaAngleUp, FaMinus, FaPlus } from "react-icons/fa";
import { IoIosAdd, IoIosRemove } from "react-icons/io";
import { Link } from "react-router-dom";
import Sar from "../assets/images/Sar.png";

export default function CategoriesAccordion() {
  const [isCategoriesOpen, setIsCategoriesOpen] = useState(false);
  const [isLocationOpen, setIsLocationOpen] = useState(false);
  const [isPriceOpen, setIsPriceOpen] = useState(false);

  const [activeIndex, setActiveIndex] = useState(null);
  const { t } = useTranslation();

  const toggleCategoriesAccordion = () => {
    setIsCategoriesOpen(!isCategoriesOpen);
    setActiveIndex(null);
  };

  const toggleLocationAccordion = () => {
    setIsLocationOpen(!isLocationOpen);
  };
  const togglePriceAccordion = () => {
    setIsPriceOpen(!isPriceOpen);
  };

  const toggleMenu = (index) => {
    setActiveIndex(activeIndex === index ? null : index);
  };

  const menuItems = [
    { title: "الاجهزة المنزلية" },
    { title: "الاثاث,المنزل و الحديقة" },
    {
      title: "جوالات",
      subItems: [
        {
          title: "سامسونج",
          sub: ["Galaxy S Series", "Galaxy Note", "Galaxy A"],
        },
        { title: "iPhone", sub: ["iPhone 15", "iPhone 14", "iPhone SE"] },
        { title: "هواوي", sub: ["P Series", "Mate Series", "Nova"] },
      ],
    },
    { title: "الملابس والاكسسوارات" },
    { title: "سيارات ومركبات" },
    {
      title: "الإلكترونيات",
      subItems: [
        {
          title: "كمبيوترات",
          sub: ["لابتوبات", "أجهزة مكتبية", "ملحقات الكمبيوتر"],
        },
        { title: "شاشات", sub: ["شاشات LED", "شاشات ذكية", "أجهزة بروجيكتور"] },
        { title: "أجهزة ألعاب", sub: ["بلايستيشن", "Xbox", "Nintendo"] },
        { title: "أجهزة صوت", sub: ["سماعات", "سماعات رأس", "Sound Systems"] },
      ],
    },
    { title: "الكاميرات والتصوير" },
    { title: "المجوهرات والساعات" },
    { title: "آخري" },
  ];

  return (
    <div className="CategoriesBarSection">
      <h4 className="title"> {t("Filters")} </h4>
      <div className="accordion-header" onClick={toggleCategoriesAccordion}>
        <h4> {t("Categories")}</h4>
        {isCategoriesOpen ? <FaAngleDown /> : <FaAngleUp />}
      </div>
      {isCategoriesOpen && (
        <ul className="accordion-content">
          {menuItems.map((item, index) => (
            <li key={index} className="menu-item">
              <div
                className="menu-title"
                onClick={() => item.subItems && toggleMenu(index)}
              >
                <div className="content">
                  {item.subItems ? (
                    activeIndex === index ? (
                      <FaMinus className="icon" />
                    ) : (
                      <FaPlus className="icon" />
                    )
                  ) : (
                    <IoIosRemove className="icon-disabled" />
                  )}
                  {item.link ? (
                    <Link to={item.link}>{item.title}</Link>
                  ) : (
                    <span>{item.title}</span>
                  )}
                </div>

                <span className="count">
                  (
                  {item.subItems
                    ? item.subItems.reduce(
                        (total, subItem) => total + (subItem.sub?.length || 0),
                        0
                      )
                    : 0}
                  )
                </span>
              </div>
              {item.subItems && activeIndex === index && (
                <div className="submenu">
                  {item.subItems.map((subItem, subIndex) => (
                    <div key={subIndex} className="submenu-category">
                      <ul>
                        {subItem.sub.map((sub, i) => (
                          <li key={i}>
                            <Link>{sub}</Link>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
      <div className="accordion-header" onClick={toggleLocationAccordion}>
        <h4> {t("location")} </h4>
        {isLocationOpen ? <FaAngleDown /> : <FaAngleUp />}
      </div>
      {isLocationOpen && (
        <ul className="accordion-content">
          <div className="locationInput">
            <input type="text" placeholder={t("chooseCountry")} />
          </div>
        </ul>
      )}
      <div className="accordion-header" onClick={togglePriceAccordion}>
        <h4> {t("budget")} </h4>
        {isPriceOpen ? <FaAngleDown /> : <FaAngleUp />}
      </div>
      {isPriceOpen && (
        <ul className="accordion-content">
          <div className="priceInputs">
            <div className="iput">
              <input type="number" placeholder={t("from")} />
              <SecureImage
                className="w-4 h-4"
                src={Sar}
                priority={true}
                alt=""
              />
            </div>
            <div className="iput">
              <input type="number" placeholder={t("to")} />
              <SecureImage
                className="w-4 h-4"
                src={Sar}
                priority={true}
                alt=""
              />
            </div>
          </div>
          <div className="apply">
            <button> {t("apply")} </button>
          </div>
        </ul>
      )}
    </div>
  );
}
