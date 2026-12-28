"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import AdminNav from "./AdminNav";
import { useAuth } from "./AuthProvider";

const label = (value) => String(value || "").replaceAll("_", " ").replace(/\b\w/g, (letter) => letter.toUpperCase());

export default function AdminOrderHistory() {
  const { user, loading } = useAuth();
  const [orders, setOrders] = useState([]);
  const [error, setError] = useState("");
  useEffect(() => { if (!user) return; user.getIdToken().then((token) => fetch("/api/admin?history=all", { headers: { Authorization: `Bearer ${token}` }, cache: "no-store" })).then(async (response) => { const body = await response.json(); if (!response.ok) throw new Error(body.error); setOrders(body.orders || []); }).catch((cause) => setError(cause.message)); }, [user]);
  return <><AdminNav/><main className="admin-page"><div className="admin-heading"><span className="eyebrow market-eyebrow"><i/> OPERATIONS ARCHIVE</span><h1>Order <em>history.</em></h1><p>Every order, its customer, delivery address, rider, and current status.</p></div>{loading ? <p>Checking access…</p> : !user ? <div className="setup-notice"><b>Admin sign-in required.</b><Link className="primary-button" href="/account?returnTo=%2Fadmin%2Forders">Sign in / create account</Link></div> : error ? <p className="form-error">{error}</p> : <section className="admin-panel"><div className="admin-history-table"><div className="admin-history-head"><span>Order</span><span>Customer and address</span><span>Status</span><span>Total</span></div>{orders.length ? orders.map((order) => <div className="admin-history-row" key={order.id}><b>{order.id.slice(0, 8)}</b><span>{order.customer?.name || order.userId}<small>{order.customer?.phone || "No phone"}<br/>{order.delivery?.address || "No address"}</small></span><span className="history-status">{label(order.status)}</span><b>₦{Number(order.total || 0).toLocaleString("en-NG")}</b></div>) : <p>No orders found.</p>}</div></section>}</main></>;
}
