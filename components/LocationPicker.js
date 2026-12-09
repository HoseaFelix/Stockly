"use client";

import { MapPin, LocateFixed } from "lucide-react";
import { useState } from "react";
import MapWidget from "./MapWidget";

export default function LocationPicker({ point, onChange }) {
  const [locationError, setLocationError] = useState("");
  const locate = () => {
    if (!navigator.geolocation) { setLocationError("This browser does not support location. Tap the map to choose a point."); return; }
    setLocationError("");
    navigator.geolocation.getCurrentPosition((position) => onChange({ lat: position.coords.latitude, lng: position.coords.longitude }), () => setLocationError("Location access was unavailable. Tap the map to choose a point."), { enableHighAccuracy: true, timeout: 12000 });
  };
  return <div className="location-picker"><div className="location-picker-head"><div><b><MapPin size={17}/> Pin your delivery point</b><small>We use this location only for this order and rider delivery.</small></div><button type="button" className="locate-button" onClick={locate}><LocateFixed size={16}/> Use my location</button></div>
    <MapWidget point={point} onSelect={onChange}/>
    {point ? <p className="location-confirmed">Location selected · {point.lat.toFixed(5)}, {point.lng.toFixed(5)}</p> : <p className="location-hint">Tap the map or allow location access to place your pin.</p>}{locationError && <p className="form-error" role="status">{locationError}</p>}
  </div>;
}
