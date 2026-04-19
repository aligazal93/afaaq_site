import React, { useState } from "react";
import { FaBoxOpen, FaDolly, FaHome } from "react-icons/fa";

import NewShipmentWizard from "./NewShipmentWizard";
import ShipmentsData from "./ShipmentsData";
import ShipmentsHome from "./ShipmentsHome";

export default function ShipmentsPage() {
  const [activeTab, setActiveTab] = useState("home");
  return (
    <div className="container my-[20px]">
      <div className="grid grid-cols-12">
        <div className="col-span-12">
          <div className="grid grid-cols-12 border border-grey p-4 mt-4 rounded-lg">
            <div className="col-span-12 xl:col-span-3">
              <ul className="border-l border-grey px-4">
                <li
                  onClick={() => setActiveTab("new")}
                  className="bg-[#45B39A] cursor-pointer my-2 p-4 flex gap-2 rounded-[8px] text-white text-custom14 font-[700] items-center"
                >
                  <FaBoxOpen size={24} /> انشاء شحنة جديدة
                </li>

                <li
                  onClick={() => setActiveTab("home")}
                  className={`cursor-pointer my-2 p-4 flex gap-2 rounded-[8px] text-custom14 font-[700] items-center
              ${
                activeTab === "home"
                  ? "bg-primary text-white"
                  : "bg-gray-100 text-gray-700"
              }`}
                >
                  <FaHome size={24} /> الرئيسية
                </li>

                <li
                  onClick={() => setActiveTab("shipments")}
                  className={`cursor-pointer my-2 p-4 flex gap-2 rounded-[8px] text-custom14 font-[700] items-center
              ${
                activeTab === "shipments"
                  ? "bg-primary text-white"
                  : "bg-gray-100 text-gray-700"
              }`}
                >
                  <FaDolly size={24} /> الشحنات
                </li>
              </ul>
            </div>
            <div className="col-span-12 xl:col-span-9">
              {activeTab === "new" && (
                <>
                  <NewShipmentWizard />
                </>
              )}

              {activeTab === "home" && <ShipmentsHome />}

              {activeTab === "shipments" && <ShipmentsData />}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
