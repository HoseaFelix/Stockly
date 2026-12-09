"use client";

import { MapContainer, Marker, Popup, TileLayer, useMap, useMapEvents } from "react-leaflet";
import { useEffect } from "react";
import L from "leaflet";

const customerIcon = L.divIcon({ className: "map-pin map-pin-customer", html: "<span></span>", iconSize: [24, 24], iconAnchor: [12, 12] });
const riderIcon = L.divIcon({ className: "map-pin map-pin-rider", html: "<span>R</span>", iconSize: [30, 30], iconAnchor: [15, 15] });
const osogbo = [7.7827, 4.5418];

function MapClick({ onSelect }) {
  useMapEvents({ click(event) { onSelect?.({ lat: event.latlng.lat, lng: event.latlng.lng }); } });
  return null;
}

function MapViewport({ point, riderPoint }) {
  const map = useMap();
  useEffect(() => {
    if (point && riderPoint) map.fitBounds([[point.lat, point.lng], [riderPoint.lat, riderPoint.lng]], { padding: [40, 40], maxZoom: 15 });
    else if (point) map.setView([point.lat, point.lng], 15);
    else map.setView(osogbo, 12);
  }, [map, point?.lat, point?.lng, riderPoint?.lat, riderPoint?.lng]);
  return null;
}

export default function MapCanvas({ point, onSelect, riderPoint }) {
  const center = point ? [point.lat, point.lng] : osogbo;
  return <MapContainer center={center} zoom={point ? 15 : 12} scrollWheelZoom className="leaflet-map">
    <TileLayer attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors' url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"/>
    <MapViewport point={point} riderPoint={riderPoint}/>
    <MapClick onSelect={onSelect}/>
    {point && <Marker position={[point.lat, point.lng]} icon={customerIcon}><Popup>Delivery point</Popup></Marker>}
    {riderPoint && <Marker position={[riderPoint.lat, riderPoint.lng]} icon={riderIcon}><Popup>Your Stockly rider</Popup></Marker>}
  </MapContainer>;
}
