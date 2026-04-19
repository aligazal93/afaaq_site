// import React from 'react'
// import { useTranslation } from 'react-i18next'
// import { MdMyLocation } from 'react-icons/md'
// import { PiMapPinAreaBold } from 'react-icons/pi'

// export default function AdLocation() {
//     const { t } = useTranslation()

//     return (
//         <div className='myLocationMap'>
//             <h4> {t("addlocation")} <button> <MdMyLocation /> أضف عنوانك </button> </h4>
//             <iframe
//                 title="map"
//                 src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3624.016619991657!2d39.1653!3d21.543333!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x0%3A0x0!2zMjHCsDMyJzM2LjAiTiAzOcKwMTAnMTEuMCJF!5e0!3m2!1sar!2ssa!4v1700000000000"
//                 width="100%"
//                 className='map'
//                 height="250"
//                 style={{ border: 0, borderRadius: "8px" }}
//                 allowFullScreen
//                 loading="lazy"
//             ></iframe>
//             <div className="locationValue">
//                 <div className="icon">
//                     <PiMapPinAreaBold />
//                 </div>
//                 <div className="myLocation">
//                     <h4> {t("address")}  </h4>
//                     <p> {t("add_your_address")}  </p>
//                 </div>
//             </div>
//         </div>
//     )
// }
