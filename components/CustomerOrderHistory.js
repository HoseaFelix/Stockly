"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { collection, onSnapshot, query, where } from "firebase/firestore";
import { ArrowLeft, ArrowRight, LoaderCircle } from "lucide-react";
import MarketplaceHeader from "./MarketplaceHeader";
import { useAuth } from "./AuthProvider";
import { clientDb, firebaseConfigured } from "../lib/firebase-client";

const label = (value) => String(value || "Processing").replaceAll("_", " ").replace(/\b\w/g, (letter) => letter.toUpperCase());

export default function CustomerOrderHistory() {
  const { user, loading } = useAuth();
  const [orders, setOrders] = useState([]);
  const [error, setError] = useState("");
  useEffect(() => { if (!user || !clientDb) return; return onSnapshot(query(collection(clientDb, "orders"), where("userId", "==", user.uid)), (snapshot) => setOrders(snapshot.docs.map((item) => ({ id: item.id, ...item.data() })).sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0))), () => setError("We couldn’t load your order history.")); }, [user]);
  return <><MarketplaceHeader/><main className="account-page order-history-page"><Link href="/account" className="simple-link"><ArrowLeft size={16}/> Account</Link><section className="account-card"><span className="eyebrow market-eyebrow"><i/> YOUR ORDERS</span><h1>Order history.</h1>{loading ? <p><LoaderCircle className="spin" size={17}/> Checking your account…</p> : !firebaseConfigured || !user ? <div className="setup-notice"><b>Sign in to view your orders.</b><Link className="primary-button" href="/account">Sign in / create account</Link></div> : error ? <p className="form-error">{error}</p> : orders.length ? <div className="history-order-list">{orders.map((order) => <Link className="account-order" href={`/orders/${order.id}`} key={order.id}><span><b>Order {order.id.slice(0, 8)}</b><small>{order.items?.length || 0} item types · ₦{Number(order.total || 0).toLocaleString("en-NG")}</small></span><span>{label(order.status)} <ArrowRight size={14}/></span></Link>)}</div> : <p>Your order history will appear here after checkout.</p>}</section></main></>;
}
