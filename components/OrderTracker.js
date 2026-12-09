"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { doc, onSnapshot } from "firebase/firestore";
import { ArrowLeft, LoaderCircle, MapPin, PackageCheck, Truck } from "lucide-react";
import MarketplaceHeader from "./MarketplaceHeader";
import MapWidget from "./MapWidget";
import { useAuth } from "./AuthProvider";
import { useCart } from "./CartProvider";
import { clientDb, firebaseConfigured } from "../lib/firebase-client";

const statusLabel = { awaiting_payment: "Waiting for payment", confirmed: "Order confirmed", preparing: "Being prepared", rider_assigned: "Rider assigned", picked_up: "On the way", delivered: "Delivered", payment_failed: "Payment failed" };

export default function OrderTracker({ orderId }) {
  const { user, loading } = useAuth();
  const cart = useCart();
  const [order, setOrder] = useState(null);
  const [error, setError] = useState("");
  useEffect(() => {
    if (!user || !clientDb || !orderId) return undefined;
    return onSnapshot(doc(clientDb, "orders", orderId), (snapshot) => {
      if (!snapshot.exists()) { setError("We couldn’t find this order."); return; }
      setOrder(snapshot.data()); setError("");
    }, () => setError("Sign in with the account used to place this order."));
  }, [user, orderId]);
  useEffect(() => {
    if (!user || !orderId || !order || order.paymentStatus !== "pending") return undefined;
    let active = true;
    const check = async () => {
      try { await fetch(`/api/orders/${orderId}/status`, { headers: { Authorization: `Bearer ${await user.getIdToken()}` }, cache: "no-store" }); } catch { /* Realtime updates and another check will refresh the status. */ }
    };
    check(); const timer = window.setInterval(() => { if (active) check(); }, 8000);
    return () => { active = false; window.clearInterval(timer); };
  }, [user, orderId, order?.paymentStatus]);
  useEffect(() => { if (order?.paymentStatus === "paid") cart.clear(); }, [order?.paymentStatus]);

  return <><MarketplaceHeader/><main className="tracking-page"><Link className="simple-link" href="/"><ArrowLeft size={16}/> Back to shopping</Link><div className="tracking-heading"><span className="eyebrow market-eyebrow"><i/> ORDER TRACKING</span><h1>Your delivery, <em>in motion.</em></h1><p>Order reference <b>{orderId}</b></p></div>
    {!firebaseConfigured ? <div className="setup-notice"><b>Order tracking needs Firebase setup.</b><p>Configure the Firebase browser credentials and server service account to view live order updates.</p></div> : loading ? <div className="tracking-loading"><LoaderCircle className="spin"/> Loading your account…</div> : !user ? <div className="setup-notice"><b>Sign in to follow this order.</b><Link href="/account" className="primary-button">Sign in <ArrowLeft size={16}/></Link></div> : error ? <div className="setup-notice"><b>{error}</b></div> : !order ? <div className="tracking-loading"><LoaderCircle className="spin"/> Loading order…</div> : <div className="tracking-grid"><section className="tracking-map-panel"><div className="tracking-map-head"><div className="rider-badge"><Truck size={19}/></div><div><b>{statusLabel[order.status] || "Order update"}</b><small>{order.riderLocation ? "Your rider’s location updates live." : "We’ll show your rider here once one is assigned."}</small></div></div><MapWidget point={order.delivery?.point || null} riderPoint={order.riderLocation || null}/><div className="map-legend"><span><i className="legend-customer"/> Delivery point</span><span><i className="legend-rider"/> Rider</span></div></section>
      <aside className="tracking-detail"><span className="eyebrow market-eyebrow"><i/> DELIVERY STATUS</span><h2>{statusLabel[order.status] || order.status}</h2>{order.paymentStatus === "failed" && <div className="setup-notice"><b>Payment wasn’t completed.</b><p>Your basket is still saved. You can return to checkout and try again.</p><Link className="primary-button" href="/checkout">Try checkout again</Link></div>}<ol className="delivery-steps">{["confirmed", "preparing", "rider_assigned", "picked_up", "delivered"].map((step, index) => { const current = ["confirmed", "preparing", "rider_assigned", "picked_up", "delivered"].indexOf(order.status); return <li className={current >= index ? "complete" : ""} key={step}><span>{index === 0 ? <PackageCheck size={15}/> : index >= 2 ? <Truck size={15}/> : <span/>}</span><div><b>{statusLabel[step]}</b>{index === 0 && order.paidAt && <small>Payment received</small>}</div></li>; })}</ol><div className="tracking-address"><MapPin size={16}/><span>{order.delivery?.address}</span></div><div className="tracking-summary"><span>{order.paymentStatus === "paid" ? "Total paid" : "Order total"}</span><b>₦{Number(order.total || 0).toLocaleString("en-NG")}</b></div></aside></div>}
  </main></>;
}
