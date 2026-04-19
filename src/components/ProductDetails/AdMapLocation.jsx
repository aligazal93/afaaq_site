// LocationMap.jsx
import React, { useEffect } from "react";
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import L from "leaflet";

// ✅ أيقونات مخصصة
import iconRetinaUrl from "../../assets/images/logo.png";
import iconUrl from "../../assets/images/logo.png";
import shadowUrl from "../../assets/images/logo.png";

// ضبط الأيقونات
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl,
  iconUrl,
  shadowUrl,
});

export default function LocationMap({ product }) {
  if (!product) return null;
  // ✅ Lazy load للـ Leaflet CSS
  useEffect(() => {
    import("leaflet/dist/leaflet.css");
  }, []);

  return (
    <div className="w-full bg-white rounded-xl shadow-md p-4">
      <h5 className="text-custom16 font-[700] text-secondary mb-3">
        {product.city}
      </h5>

      <div
        className="w-full overflow-hidden rounded-xl"
        style={{ aspectRatio: "16/9" }} // لتقليل CLS
      >
        <MapContainer
          center={[product.latitude, product.longitude]}
          zoom={12}
          scrollWheelZoom={false}
          className="w-full h-full rounded-xl"
        >
          <TileLayer
            attribution="&copy; OpenStreetMap"
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />

          <Marker position={[product.latitude, product.longitude]}>
            <Popup>📍 {product.address}</Popup>
          </Marker>
        </MapContainer>
      </div>
    </div>
  );
}
