"use client";

import { useEffect, useState } from "react";
import MarketplaceHeader from "./MarketplaceHeader";
import { useAuth } from "./AuthProvider";
import MapWidget from "./MapWidget";

export default function RiderConsole() {
  const { user, loading } = useAuth();
  const [isRider, setIsRider] = useState(false);
  const [orderId, setOrderId] = useState("");
  const [point, setPoint] = useState(null);
  const [message, setMessage] = useState("");
  const [sharing, setSharing] = useState(false);

  useEffect(() => { let live = true; if (user) user.getIdTokenResult().then((token) => { if (live) setIsRider(token.claims.role === "rider"); }); return () => { live = false; }; }, [user]);
  useEffect(() => {
    if (!sharing || !user || !orderId) return undefined;
    const watchId = navigator.geolocation.watchPosition(async (position) => {
      const next = { lat: position.coords.latitude, lng: position.coords.longitude };
      setPoint(next);
      try {
        const response = await fetch("/api/rider/location", { method: "POST", headers: { "Content-Type": "application/json", Authorization: `Bearer ${await user.getIdToken()}` }, body: JSON.stringify({ orderId, point: next }) });
        const body = await response.json(); if (!response.ok) throw new Error(body.error || "Location could not be sent.");
        setMessage("Location shared with the customer.");
      } catch (error) { setMessage(error.message); setSharing(false); }
    }, () => { setMessage("Allow location access to share your rider position."); setSharing(false); }, { enableHighAccuracy: true, maximumAge: 5000, timeout: 15000 });
    return () => navigator.geolocation.clearWatch(watchId);
  }, [sharing, user, orderId]);

  return <><MarketplaceHeader/><main className="rider-page"><span className="eyebrow market-eyebrow"><i/> STOCKLY DELIVERY TEAM</span><h1>Rider <em>console.</em></h1>{loading ? <p>Checking sign-in…</p> : !user ? <div className="setup-notice">Sign in with your rider account to start location sharing.</div> : !isRider ? <div className="setup-notice"><b>This account is not set up as a rider.</b><p>An administrator must grant it the Firebase custom claim <code>role: rider</code> before it can share delivery locations.</p></div> : <div className="rider-console-card"><h2>Share your delivery location</h2><p>Only enter an order assigned to this rider account. Your live position will appear on the customer’s order tracking page.</p><label>Assigned order ID<input value={orderId} onChange={(event) => setOrderId(event.target.value.trim())} required placeholder="Paste the order ID"/></label>{point && <MapWidget point={point}/>}<button className="primary-button" type="button" disabled={!orderId || sharing} onClick={() => { setMessage(""); setSharing(true); }}>{sharing ? "Sharing location…" : "Start sharing location"}</button>{sharing && <button className="simple-link stop-sharing" type="button" onClick={() => setSharing(false)}>Stop sharing</button>}{message && <p role="status">{message}</p>}</div>}</main></>;
}
