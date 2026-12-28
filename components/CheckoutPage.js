"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight, LoaderCircle, ShieldCheck } from "lucide-react";
import MarketplaceHeader from "./MarketplaceHeader";
import LocationPicker from "./LocationPicker";
import { useAuth } from "./AuthProvider";
import { useCart } from "./CartProvider";
import { deliveryFee, findGood, getGoodVariant } from "../data/catalog";

export default function CheckoutPage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const cart = useCart();
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [notes, setNotes] = useState("");
  const [point, setPoint] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const lines = cart.items.map((item) => {
    const product = findGood(item.id);
    return { ...item, product, variant: getGoodVariant(product, item.variantId) };
  }).filter((item) => item.product);
  useEffect(() => { if (!user) return; let active = true; user.getIdToken().then((token) => fetch("/api/profile", { headers: { Authorization: `Bearer ${token}` } })).then((response) => response?.json()).then((profile) => { if (!active || !profile) return; setName(profile.name || ""); setPhone(profile.whatsappNumber || ""); setAddress(profile.address || ""); }).catch(() => {}); return () => { active = false; }; }, [user]);
  const pricesReady = lines.length > 0 && Number.isFinite(deliveryFee) && lines.every((item) => Number.isFinite(item.variant?.price) && item.variant.price > 0);
  const submit = async (event) => {
    event.preventDefault(); setBusy(true); setError("");
    try {
      const token = await user.getIdToken();
      const response = await fetch("/api/orders", { method: "POST", headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` }, body: JSON.stringify({ items: cart.items, delivery: { name, phone, address, notes, point } }) });
      const body = await response.json();
      if (!response.ok) throw new Error(body.error || "We couldn’t start checkout.");
      cart.clear();
      router.push(`/orders/${body.orderId}`);
    } catch (cause) { setError(cause.message || "We couldn’t start checkout. Please try again."); setBusy(false); }
  };
  return <><MarketplaceHeader/><main className="checkout-page"><div className="checkout-heading"><Link href="/cart" className="simple-link"><ArrowLeft size={16}/> Basket</Link><span className="eyebrow market-eyebrow"><i/> CHECKOUT</span><h1>Where should we <em>bring it?</em></h1><p>Share your delivery details and pin the drop-off point.</p></div>
    {!lines.length ? <div className="setup-notice"><b>Your basket is empty.</b><p>Add something from the catalogue before checkout.</p><Link href="/" className="simple-link">Browse goods <ArrowRight size={16}/></Link></div> : loading ? <div className="setup-notice">Checking your sign-in…</div> : !user ? <div className="setup-notice"><b>Sign in to continue.</b><p>Your basket is saved on this device while you sign in or create your account.</p><Link className="primary-button" href="/account?returnTo=%2Fcheckout">Sign in / create account <ArrowRight size={17}/></Link></div> : <form className="checkout-layout" onSubmit={submit}>
      <div className="checkout-fields"><section className="checkout-panel"><h2>Contact details</h2><label>Your name<input value={name} onChange={(event) => setName(event.target.value)} required maxLength={100} autoComplete="name" placeholder="Name for this order"/></label><label>Phone number<input value={phone} onChange={(event) => setPhone(event.target.value)} required minLength={7} maxLength={25} type="tel" autoComplete="tel" placeholder="080 1234 5678"/></label><label>Delivery address<input value={address} onChange={(event) => setAddress(event.target.value)} required minLength={8} maxLength={400} autoComplete="street-address" placeholder="House number, street, area"/></label><label>Delivery notes <span>(optional)</span><textarea value={notes} onChange={(event) => setNotes(event.target.value)} maxLength={500} placeholder="Gate colour, landmark, or helpful instructions"/></label></section>
        <section className="checkout-panel"><h2>Delivery location</h2><p>Allow browser location access or tap the map to drop a pin. This is needed to guide your rider.</p><LocationPicker point={point} onChange={setPoint}/></section></div>
      <aside className="checkout-summary"><span className="eyebrow market-eyebrow"><i/> YOUR ORDER</span><h2>{cart.count} items</h2>{lines.map((item) => <div className="checkout-summary-item" key={`${item.id}-${item.variantId || "default"}`}><span>{item.quantity} × {item.product.name} <small>{item.variant?.label}</small></span><b>{item.variant == null ? "Price pending" : `₦${(item.variant.price * item.quantity).toLocaleString("en-NG")}`}</b></div>)}<div className="checkout-summary-item"><span>Delivery</span><b>{deliveryFee == null ? "Price pending" : `₦${deliveryFee.toLocaleString("en-NG")}`}</b></div><div className="checkout-grand-total"><span>Total</span><b>{pricesReady ? `₦${(lines.reduce((sum, item) => sum + item.variant.price * item.quantity, deliveryFee)).toLocaleString("en-NG")}` : "Pending"}</b></div>
        {!pricesReady && <div className="setup-notice compact-notice"><b>Checkout is being prepared.</b><p>Add each item’s <code>checkoutPrice</code> and set <code>deliveryFee</code> in <code>data/catalog.js</code> when your prices are ready.</p></div>}
        {error && <p className="form-error" role="alert">{error}</p>}
        <button className="primary-button checkout-pay-button" disabled={!pricesReady || !point || busy}>{busy ? <><LoaderCircle className="spin" size={17}/> Placing order…</> : <>Place order <ArrowRight size={17}/></>}</button><small className="secure-note"><ShieldCheck size={14}/> Payment is temporarily skipped while ordering is being tested.</small>
      </aside>
    </form>}
  </main></>;
}
