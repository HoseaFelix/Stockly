"use client";

import { useEffect, useState } from "react";
import MarketplaceHeader from "./MarketplaceHeader";
import { useAuth } from "./AuthProvider";
import MapWidget from "./MapWidget";
import { doc, onSnapshot } from "firebase/firestore";
import { clientDb } from "../lib/firebase-client";

export default function RiderConsole() {
  const { user, loading } = useAuth();
  const [isRider, setIsRider] = useState(false);
  const [assignedOrder, setAssignedOrder] = useState(null);
  const [orderId, setOrderId] = useState("");
  const [point, setPoint] = useState(null);
  const [message, setMessage] = useState("");
  const [sharing, setSharing] = useState(false);

  useEffect(() => { let live = true; if (user) user.getIdTokenResult().then((token) => { if (live) setIsRider(["rider", "staff", "admin", "superadmin"].includes(token.claims.role)); }); return () => { live = false; }; }, [user]);
  useEffect(() => { if (!user || !orderId) return; if (clientDb) return onSnapshot(doc(clientDb, "orders", orderId), (snapshot) => { if (snapshot.exists() && snapshot.data().assignedRiderId === user.uid) setAssignedOrder({ id: snapshot.id, ...snapshot.data() }); }); user.getIdToken().then((token) => fetch(`/api/rider/location?orderId=${encodeURIComponent(orderId)}`, { headers: { Authorization: `Bearer ${token}` } })).then((response) => response.json()).then((body) => { if (body.id) setAssignedOrder(body); }).catch(() => {}); }, [user, orderId]);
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

  return <><MarketplaceHeader/><main className="rider-page"><span className="eyebrow market-eyebrow"><i/> STOCKLY DELIVERY TEAM</span><h1>Rider <em>console.</em></h1>{loading ? <p>Checking sign-in…</p> : !user ? <div className="setup-notice">Sign in with your rider account to start location sharing.</div> : !isRider ? <div className="setup-notice"><b>This account is not set up as a rider.</b><p>An administrator must grant it a delivery role from the admin page.</p></div> : <div className="rider-console-card"><h2>Share your delivery location</h2><p>Enter an assigned order to see the customer’s drop-off point and share your live position.</p><label>Assigned order ID<input value={orderId} onChange={(event) => setOrderId(event.target.value.trim())} required placeholder="Paste the order ID"/></label>{assignedOrder?.delivery?.point && <MapWidget point={assignedOrder.delivery.point} riderPoint={point}/>}<button className="primary-button" type="button" disabled={!orderId || sharing} onClick={() => { setMessage(""); setSharing(true); }}>{sharing ? "Sharing location…" : "Start sharing location"}</button>{sharing && <button className="simple-link stop-sharing" type="button" onClick={() => setSharing(false)}>Stop sharing</button>}{message && <p role="status">{message}</p>}</div>}</main></>;
}
