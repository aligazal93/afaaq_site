// // src/pages/PaymentCallback.js
// import { useEffect } from "react";
// import { useNavigate, useLocation } from "react-router-dom";

// export default function PaymentCallback() {
//   const navigate = useNavigate();
//   const location = useLocation();

//   useEffect(() => {
//     const query = new URLSearchParams(location.search);
//     const status = query.get("status");   
//     const message = query.get("message");
//     if (status === "paid" && message === "APPROVED") {
//       navigate("/"); // توجيه للصفحة الرئيسية
//     } else {
//       navigate("/"); 
//     }
//   }, [location, navigate]);

//   return null; 
// }
