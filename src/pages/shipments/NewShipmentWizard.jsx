import { useEffect, useRef, useState } from "react";

import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  useMapEvents,
} from "react-leaflet";
import L from "leaflet";
import { useSelector } from "react-redux";

import SenderData from "./steps/SenderData";
import ShipmentDetails from "./steps/ShipmentDetails";
import ShippingCompany from "./steps/ShippingCompany";
import RecipientData from "./steps/RecipientData";
import axiosApp from "../../utils/AxiosConfig";
import toast from "react-hot-toast";

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl:
    "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
});

export default function NewShipmentWizard() {
  /* ===== Steps ===== */
  const steps = [
    "بيانات الراسل",
    "بيانات المستلم",
    "تفاصيل الشحنة",
    "شركة الشحن",
  ];
  const [currentStep, setCurrentStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const { user } = useSelector((state) => state.auth);

  const [shipmentData, setShipmentData] = useState({
    sender: {},
    recipient: {},
    details: {},
  });
  const token = useSelector((state) => state.auth.token);

  const validateSender = () => {
    const sender = shipmentData.sender;
    if (!user?.name) return "ادخل اسم المرسل";
    if (!user?.mobile) return "ادخل رقم الجوال";
    if (!user?.email) return "ادخل البريد الالكتروني";
    if (!sender.shipper_country) return "اختر الدولة";
    if (!sender.shipper_region) return "اختر المنطقة";
    if (!sender.shipper_city) return "اختر المدينة";
    if (!sender.shipper_short_address) return "ادخل العنوان الوطني";
    if (!sender.shipper_postal_code) return "ادخل الرمز البريدي";
    if (!sender.shipper_address) return "ادخل العنوان";
    if (!sender.shipper_latitude || !sender.shipper_longitude)
      return "حدد الموقع على الخريطة";
    return null;
  };

  const validateRecipient = () => {
    const receiver = shipmentData.recipient;

    if (!receiver.receiver_name) return "ادخل اسم المستلم";
    if (!receiver.receiver_mobile) return "ادخل رقم جوال المستلم";
    if (!receiver.receiver_email) return "ادخل البريد الالكتروني للمستلم";
    if (!receiver.receiver_country) return "اختر الدولة";
    if (!receiver.receiver_region) return "اختر المنطقة";
    if (!receiver.receiver_city) return "اختر المدينة";
    if (!receiver.receiver_short_address) return "ادخل العنوان الوطني";
    if (!receiver.receiver_postal_code) return "ادخل الرمز البريدي";
    if (!receiver.receiver_address) return "ادخل عنوان المستلم";
    if (!receiver.receiver_latitude || !receiver.receiver_longitude)
      return "حدد موقع المستلم على الخريطة";

    return null;
  };

  const validateShipmentDetails = () => {
    const details = shipmentData.details;

    if (!details.box_count) return "ادخل عدد الصناديق";
    if (!details.weight) return "ادخل وزن الشحنة";
    if (!details.length) return "ادخل طول الشحنة";
    if (!details.width) return "ادخل عرض الشحنة";
    if (!details.height) return "ادخل ارتفاع الشحنة";
    if (Number(details.weight) > 100) return "الوزن يجب ألا يتجاوز 100 كجم";
    if (!details.description) return "ادخل وصف الشحنة";
    if (!details.package_type) return "اختر نوع الشحنة";
    if (details.add_pickup === undefined || details.add_pickup === null)
      return "اختر نوع الاستلام";
    if (!details.payment_method) return "اختر طريقة الدفع";

    return null;
  };

  const updateStepData = (step, newData) => {
    setShipmentData((prev) => ({
      ...prev,
      [step]: {
        ...prev[step],
        ...newData,
      },
    }));
  };

  const handleCreateShipment = async () => {
    const error = validateShipmentDetails();

    if (error) {
      toast.error(error);
      return;
    }
    try {
      setLoading(true);

      const data = {
        shipper_name: user?.name,
        shipper_mobile: user?.mobile,
        shipper_email: user?.email,
        shipper_country: shipmentData.sender.shipper_country,
        shipper_region: shipmentData.sender.shipper_region,
        shipper_city: shipmentData.sender.shipper_city,
        shipper_address: shipmentData.sender.shipper_address,
        shipper_postal_code: shipmentData.sender.shipper_postal_code,
        shipper_latitude: shipmentData.sender.shipper_latitude,
        shipper_longitude: shipmentData.sender.shipper_longitude,
        shipper_short_address: shipmentData.sender.shipper_short_address,

        receiver_name: shipmentData.recipient.receiver_name,
        receiver_mobile: shipmentData.recipient.receiver_mobile,
        receiver_email: shipmentData.recipient.receiver_email,
        receiver_country: shipmentData.recipient.receiver_country,
        receiver_region: shipmentData.recipient.receiver_region,
        receiver_city: shipmentData.recipient.receiver_city,
        receiver_address: shipmentData.recipient.receiver_address,
        receiver_postal_code: shipmentData.recipient.receiver_postal_code,
        receiver_latitude: shipmentData.recipient.receiver_latitude,
        receiver_longitude: shipmentData.recipient.receiver_longitude,
        receiver_short_address: shipmentData.recipient.receiver_short_address,

        length: Number(shipmentData.details.length),
        width: Number(shipmentData.details.width),
        height: Number(shipmentData.details.height),
        weight: Number(shipmentData.details.weight),
        box_count: Number(shipmentData.details.box_count),
        package_type: shipmentData.details.package_type?.toLowerCase().trim(),
        add_pickup: Number(shipmentData.details.add_pickup),
        description: shipmentData.details.description,
        payment_method: shipmentData.details.payment_method,
      };
      const formData = new FormData();
      Object.entries(data).forEach(([key, value]) => {
        if (value !== undefined && value !== null) formData.append(key, value);
      });

      const res = await axiosApp.post("shipments/create-shipment", formData, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      toast.success(res.data.message);

      if (!res.data.error) {
        setShipmentId(res.data.data.id);
        setCurrentStep(3);
      }
    } catch (err) {
      const response = err.response?.data;

      if (response) {
        if (response.errors) {
          const firstError = Object.values(response.errors)[0]?.[0];

          toast.error(firstError || response.message);
        } else if (response.message) {
          toast.error(response.message);
        }
      } else {
        toast.error("حدث خطأ أثناء إنشاء الشحنة. يرجى المحاولة مرة أخرى.");
      }

      console.error("❌ ERROR:", err.response?.data || err.message);
    } finally {
      setLoading(false);
    }
  };

  const { items: languageItems } = useSelector((state) => state.AppLanguage);
  const translate = languageItems?.file_name;
  const validators = {
    0: validateSender,
    1: validateRecipient,
    2: validateShipmentDetails,
  };

  const nextStep = () => {
    const validate = validators[currentStep];

    if (validate) {
      const error = validate();

      if (error) {
        toast.error(error);
        return;
      }
    }

    setCurrentStep((prev) => prev + 1);
  };
  const prevStep = () => currentStep > 0 && setCurrentStep((s) => s - 1);
  const [shipmentId, setShipmentId] = useState(null);

  return (
    <div className="p-6 border rounded-lg bg-white">
      <div className="relative mt-4 flex border-b border-[#D3D3D380] pb-6 items-center mb-6">
        {steps.map((step, index) => (
          <div
            key={index}
            className="flex flex-1 flex-col items-center relative"
          >
            <div
              className={`w-10 h-10 rounded-full border flex items-center justify-center mb-1 z-10
      ${
        index <= currentStep
          ? "bg-[#45B39A] border-[#5A60A81A] text-white"
          : "bg-white border-[#5A60A81A] text-[#495057]"
      } font-[700] text-custom14`}
            >
              {index + 1}
            </div>
            {index < steps.length - 1 && (
              <div className="hidden md:block absolute top-5 right-1/2 translate-x-1/9 w-full h-[2px] bg-[#D3D3D380] z-[9] " />
            )}

            <span className="text-custom12 font-[700] text-center text-[#74788D] px-1">
              {step}
            </span>
          </div>
        ))}
      </div>

      {currentStep === 0 && (
        <>
          <SenderData
            data={shipmentData.sender}
            setData={(data) => updateStepData("sender", data)}
          />
          {/* <pre>{JSON.stringify(shipmentData.sender, null, 2)}</pre> */}
        </>
      )}
      {currentStep === 1 && (
        <>
          <RecipientData
            data={shipmentData.recipient}
            setData={(data) => updateStepData("recipient", data)}
          />
          {/* <pre>{JSON.stringify(shipmentData.recipient, null, 2)}</pre> */}
        </>
      )}

      {currentStep === 2 && (
        <>
          <ShipmentDetails
            data={shipmentData.details}
            setData={(data) => updateStepData("details", data)}
          />
          {/* <pre>{JSON.stringify(shipmentData.details, null, 2)}</pre> */}
        </>
      )}

      {currentStep === 3 && <ShippingCompany shipmentId={shipmentId} />}
      <div className="flex justify-between mt-8">
        {currentStep > 0 ? (
          <button
            type="button"
            onClick={prevStep}
            className="bg-secondary/5 p-[10px] text-center font-[700] text-custom14 w-[150px] rounded-[8px] text-secondary"
          >
            السابق
          </button>
        ) : (
          <div />
        )}

        {currentStep === 2 ? (
          <button
            type="button"
            onClick={handleCreateShipment}
            disabled={loading}
            className="bg-primary p-[10px] text-center w-[180px] rounded-[8px] text-white font-[700]"
          >
            {loading ? "جاري الإرسال..." : "إرسال الطلب"}
          </button>
        ) : currentStep < steps.length - 1 ? (
          <button
            type="button"
            onClick={nextStep}
            className="bg-primary p-[10px] text-center w-[250px] rounded-[8px] text-white"
          >
            التالي
          </button>
        ) : null}
      </div>
    </div>
  );
}
