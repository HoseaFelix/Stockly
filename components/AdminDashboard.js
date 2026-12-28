"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import AdminNav from "./AdminNav";
import { useAuth } from "./AuthProvider";

const statuses = ["confirmed", "preparing", "rider_assigned", "going_to_pickup", "picked_up", "delivering", "delivered"];
const label = (value) => String(value || "").replaceAll("_", " ").replace(/\b\w/g, (letter) => letter.toUpperCase());

export default function AdminDashboard() {
  const { user, loading } = useAuth();
  const [data, setData] = useState({ orders: [], users: [], role: null, stats: {} });
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [newUser, setNewUser] = useState({ name: "", email: "", password: "", role: "staff" });
  const [pin, setPin] = useState({});
  const [passwords, setPasswords] = useState({});

  const load = async () => {
    if (!user) return;
    const response = await fetch("/api/admin", { headers: { Authorization: `Bearer ${await user.getIdToken()}` }, cache: "no-store" });
    const body = await response.json();
    if (!response.ok) throw new Error(body.error);
    setData(body);
  };
  const run = async (payload, success = "Saved.") => {
    setError(""); setMessage("");
    try {
      const response = await fetch("/api/admin", { method: "POST", headers: { "Content-Type": "application/json", Authorization: `Bearer ${await user.getIdToken(true)}` }, body: JSON.stringify(payload) });
      const body = await response.json();
      if (!response.ok) throw new Error(body.error || "Admin action failed.");
      setMessage(success); await load();
    } catch (cause) { setError(cause.message); }
  };
  useEffect(() => { let active = true; if (!user) return () => { active = false; }; (async () => { try { const response = await fetch("/api/admin", { headers: { Authorization: `Bearer ${await user.getIdToken()}` }, cache: "no-store" }); const body = await response.json(); if (!response.ok) throw new Error(body.error); if (active) setData(body); } catch (cause) { if (active) setError(cause.message); } })(); return () => { active = false; }; }, [user]);

  if (loading) return <><AdminNav/><main className="admin-page"><p>Checking access…</p></main></>;
  if (!user) return <><AdminNav/><main className="admin-page"><div className="setup-notice"><b>Admin sign-in required.</b><p>Sign in with the account you want to use as the first admin.</p><Link className="primary-button" href="/account?returnTo=%2Fadmin">Sign in / create account</Link></div></main></>;

  return <><AdminNav/><main className="admin-page">
    <div className="admin-heading"><span className="eyebrow market-eyebrow"><i/> STOCKLY OPERATIONS</span><h1>Admin <em>control room.</em></h1><p>Role: <b>{label(data.role)}</b>. Orders, customers, riders, and team access.</p></div>
    {error && <p className="form-error" role="alert">{error}</p>}{message && <p className="profile-message" role="status">{message}</p>}
    {!data.role && <section className="admin-panel"><h2>Claim first-admin access</h2><p>If no super admin exists yet, this account can become the first one.</p><button className="primary-button" onClick={() => run({ action: "bootstrap", name: user.displayName || user.email }, "You are now the super admin. Refresh your session to continue.")}>Become super admin</button></section>}
    {data.role && <>
      <section className="admin-stats">{[[data.stats?.thisMonth, "Orders this month"], [data.stats?.allTime, "All-time orders"], [data.stats?.pending, "Pending orders"], [data.stats?.delivered, "Delivered orders"], [data.stats?.active, "Active orders"], [data.users.length, "Customer and team accounts"]].map(([value, text]) => <div key={text}><b>{value ?? 0}</b><span>{text}</span></div>)}</section>
      <section className="admin-panel"><div className="admin-panel-head"><div><span className="eyebrow market-eyebrow"><i/> DELIVERY QUEUE</span><h2>Orders and assignments</h2></div><button className="simple-link" onClick={() => load().catch((cause) => setError(cause.message))}>Refresh</button></div>{data.orders.length ? <div className="admin-orders">{data.orders.map((order) => <article className="admin-order" key={order.id}><div><b>Order {order.id.slice(0, 8)}</b><small>{order.customer?.name || order.userId} · ₦{Number(order.total || 0).toLocaleString("en-NG")}</small><small>{order.delivery?.address}</small></div><div className="admin-order-actions"><select value={order.status} onChange={(event) => run({ action: "status", orderId: order.id, status: event.target.value })}>{statuses.map((status) => <option key={status} value={status}>{label(status)}</option>)}</select><select value={order.assignedRiderId || ""} onChange={(event) => run({ action: "assign-rider", orderId: order.id, riderId: event.target.value || user.uid }, "Rider assigned.")}><option value="">Assign a rider…</option><option value={user.uid}>Me ({data.role})</option>{data.users.filter((item) => ["rider", "staff", "admin", "superadmin"].includes(item.role)).map((item) => <option value={item.id} key={item.id}>{item.name || item.email} · {item.role}</option>)}</select>{order.assignedRiderId === user.uid && order.status !== "delivered" && <div className="admin-deliver"><input inputMode="numeric" maxLength={4} placeholder="4-digit PIN" value={pin[order.id] || ""} onChange={(event) => setPin((current) => ({ ...current, [order.id]: event.target.value }))}/><button className="primary-button" onClick={() => run({ action: "deliver", orderId: order.id, pin: pin[order.id] }, "Delivery confirmed.")}>Confirm delivery</button></div>}</div></article>)}</div> : <p>No orders yet.</p>}</section>
      {data.role === "superadmin" && <section className="admin-panel"><span className="eyebrow market-eyebrow"><i/> TEAM ACCESS</span><h2>Create a team account</h2><form className="admin-create-form" onSubmit={(event) => { event.preventDefault(); run({ action: "create-user", ...newUser }, "Team account created."); setNewUser({ name: "", email: "", password: "", role: "staff" }); }}><input placeholder="Full name" required value={newUser.name} onChange={(event) => setNewUser({ ...newUser, name: event.target.value })}/><input type="email" placeholder="Email" required value={newUser.email} onChange={(event) => setNewUser({ ...newUser, email: event.target.value })}/><input type="password" minLength={8} placeholder="Temporary password" required value={newUser.password} onChange={(event) => setNewUser({ ...newUser, password: event.target.value })}/><select value={newUser.role} onChange={(event) => setNewUser({ ...newUser, role: event.target.value })}><option value="admin">Admin</option><option value="staff">Staff</option><option value="rider">Rider</option></select><button className="primary-button">Create account</button></form></section>}
      <section className="admin-panel" id="customers"><div className="admin-panel-head"><div><span className="eyebrow market-eyebrow"><i/> CUSTOMER DIRECTORY</span><h2>Customers and account access</h2></div></div><div className="admin-users">{data.users.map((item) => <div key={item.id} className="admin-user-row"><span><b>{item.name || "Unnamed customer"}</b><small>{item.email} · {label(item.role)} · {item.disabled ? "Disabled" : "Active"}</small><small>{item.whatsappNumber || "No phone saved"} · {item.address || "No delivery address saved"}</small></span>{["superadmin", "admin"].includes(data.role) && <div className="admin-user-actions"><button type="button" className="admin-small-button" onClick={() => run({ action: "disable-user", uid: item.id, disabled: !item.disabled }, item.disabled ? "Account enabled." : "Account disabled.")}>{item.disabled ? "Enable" : "Disable"}</button><input type="password" minLength={8} placeholder="New password" value={passwords[item.id] || ""} onChange={(event) => setPasswords((current) => ({ ...current, [item.id]: event.target.value }))}/><button type="button" className="admin-small-button" onClick={() => run({ action: "reset-password", uid: item.id, password: passwords[item.id] }, "Password reset.")}>Reset password</button>{data.role === "superadmin" && <select value={item.role || "customer"} onChange={(event) => run({ action: "set-role", uid: item.id, role: event.target.value })}><option value="customer">Customer</option><option value="admin">Admin</option><option value="staff">Staff</option><option value="rider">Rider</option><option value="superadmin">Super admin</option></select>}</div>}</div>)}</div></section>
    </>}
  </main></>;
}
