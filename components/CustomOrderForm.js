"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { doc, onSnapshot } from "firebase/firestore";
import { ArrowRight, Check, LoaderCircle, MessageCircle, NotebookPen } from "lucide-react";
import MarketplaceHeader from "./MarketplaceHeader";
import { useAuth } from "./AuthProvider";
import { clientDb, firebaseConfigured } from "../lib/firebase-client";

export default function CustomOrderForm() {
  const { user, loading } = useAuth();
  const [profile, setProfile] = useState(null);
  const [itemList, setItemList] = useState("");
  const [area, setArea] = useState("");
  const [notes, setNotes] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [requestId, setRequestId] = useState("");

  useEffect(() => {
    if (!user || !clientDb) return undefined;
    return onSnapshot(doc(clientDb, "users", user.uid), (snapshot) => setProfile(snapshot.exists() ? snapshot.data() : null), () => setProfile(null));
  }, [user]);

  const submit = async (event) => {
    event.preventDefault(); setBusy(true); setError("");
    try {
      const response = await fetch("/api/custom-orders", { method: "POST", headers: { "Content-Type": "application/json", Authorization: `Bearer ${await user.getIdToken()}` }, body: JSON.stringify({ itemList, area, notes }) });
      const body = await response.json();
      if (!response.ok) throw new Error(body.error || "We couldn’t send your request.");
      setRequestId(body.requestId);
    } catch (cause) { setError(cause.message || "We couldn’t send your request."); }
    finally { setBusy(false); }
  };

  return <><MarketplaceHeader/><main className="custom-order-page"><div className="custom-order-intro"><span className="eyebrow market-eyebrow"><i/> LOOKING FOR SOMETHING SPECIFIC?</span><h1>Send us your <em>shopping list.</em></h1><p>Tell us what you need, even if it isn’t in the catalogue. We’ll check prices and availability, then message you a quote on WhatsApp before you decide.</p></div>
    {!firebaseConfigured ? <div className="setup-notice"><b>Custom orders need Firebase setup.</b><p>Account sign-in and request storage will be available after Firebase is configured.</p></div> : loading ? <div className="setup-notice">Checking your account…</div> : !user ? <div className="custom-signin-card"><NotebookPen size={25}/><h2>Sign in to send your list.</h2><p>Your WhatsApp number is saved with your account, so we know where to send your quote.</p><Link className="primary-button" href="/account">Sign in or create account <ArrowRight size={16}/></Link></div> : requestId ? <section className="custom-success"><div><Check size={24}/></div><span className="eyebrow market-eyebrow"><i/> LIST RECEIVED</span><h2>We’ll check it for you.</h2><p>Your list is saved. The Stockly team will check availability and prices, then message <b>{profile?.whatsappNumber || "your saved WhatsApp number"}</b>.</p><small>Request reference: {requestId}</small><Link href="/">Back to shopping <ArrowRight size={16}/></Link></section> : <form className="custom-order-form" onSubmit={submit}>
      <div className="quote-contact"><span><MessageCircle size={17}/></span><div><b>We’ll send your quote on WhatsApp</b><small>{profile?.whatsappNumber || "WhatsApp number missing"} · <Link href="/account">Edit account details</Link></small></div></div>
      <label htmlFor="custom-items">What would you like us to find?<textarea id="custom-items" value={itemList} onChange={(event) => setItemList(event.target.value)} required minLength={5} maxLength={5000} rows={7} placeholder={"For example:\n• 2 tubs of plain yoghurt\n• 1 bag of rice\n• Fresh spinach for soup"}/><small>Include quantities, preferred brands or sizes if you have them.</small></label>
      <label htmlFor="custom-area">Delivery area or neighbourhood<input id="custom-area" value={area} onChange={(event) => setArea(event.target.value)} required minLength={2} maxLength={150} placeholder="e.g. Oke-Fia, Osogbo"/></label>
      <label htmlFor="custom-notes">Anything else we should know? <span>(optional)</span><textarea id="custom-notes" value={notes} onChange={(event) => setNotes(event.target.value)} maxLength={1000} rows={3} placeholder="Alternative brands, budget, timing..."/></label>
      {error && <p className="form-error" role="alert">{error}</p>}
      <p className="custom-order-terms">Sending a list doesn’t place an order. We’ll message a price and availability first; you choose whether to continue.</p>
      <button className="primary-button custom-submit" disabled={busy || !profile?.whatsappNumber}>{busy ? <><LoaderCircle className="spin" size={16}/> Sending your list…</> : <>Send my list <ArrowRight size={16}/></>}</button>
      {!profile?.whatsappNumber && <p className="form-error">Add a WhatsApp number in <Link href="/account">your account</Link> before submitting.</p>}
    </form>}
  </main></>;
}
