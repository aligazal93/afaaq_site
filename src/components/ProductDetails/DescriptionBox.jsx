import React, { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { BsInfoCircle } from "react-icons/bs";
import { FaTimes } from "react-icons/fa";
import { FaWalkieTalkie } from "react-icons/fa6";
import { IoWarningOutline } from "react-icons/io5";
import { PiSealWarningBold } from "react-icons/pi";
import { useDispatch, useSelector } from "react-redux";
export default function DescriptionBox() {
  const { items } = useSelector((state) => state.AppLanguage);
  const translate = items?.file_name;
  return (
       <div className="w-full p-4 bg-white shadow rounded-lg border border-gray-100">
         <div className="flex items-center gap-2 text-gray-700">
           <h4 className="flex items-center gap-2 font-[700] text-custom14 text-gray-800">
             <PiSealWarningBold size={22} className="text-primary"   /> {translate?.headline_of_the_alert}
           </h4>
         </div>
   
         <hr className="my-3 border-gray-200" />
   
         <div className="flex items-center justify-between">
           <h4 className="font-[700] text-custom14 text-gray-800">
            {translate?.text_of_the_alert}
           </h4>
         </div>
   

       </div>
  )
}
