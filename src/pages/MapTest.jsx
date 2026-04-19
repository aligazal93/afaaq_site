// MapTest.jsx
import React from 'react'
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet'
import 'leaflet/dist/leaflet.css'
import L from 'leaflet'
import Logo from "../assets//images/logo.png"

const customIcon = L.icon({
    iconUrl: Logo,
    iconSize: [140, 40],     
    iconAnchor: [120, 40],  
    popupAnchor: [0, -40],   
    shadowUrl: null,
  })

export default function MapTest() {
  const position = [ 30.5715, 31.0090] 

  return (
    <div className='map'>
      <div className="container">
        <div className="row">
          <div className="col-md-12">
            <MapContainer center={position} zoom={6} scrollWheelZoom={true}>
              <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              />
              <Marker position={position} icon={customIcon}>
                <Popup>
                  موقعك الحالي
                </Popup>
              </Marker>
            </MapContainer>
          </div>
        </div>
      </div>
    </div>
  )
}
