"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { createUserWithEmailAndPassword, GoogleAuthProvider, linkWithCredential, OAuthProvider, sendPasswordResetEmail, signInWithEmailAndPassword, signInWithPopup, signOut, updateProfile } from "firebase/auth";
import { collection, doc, onSnapshot, query, where } from "firebase/firestore";
import { ArrowRight, LoaderCircle, LockKeyhole, Mail, UserRound } from "lucide-react";
import { clientAuth, clientDb, firebaseConfigured } from "../lib/firebase-client";
import { useAuth } from "./AuthProvider";
import MarketplaceHeader from "./MarketplaceHeader";

function AppleLogo() {
  return <svg className="apple-logo" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path fill="currentColor" d="M17.05 20.28c-.98.95-2.05.8-3.08.35-1.09-.46-2.09-.48-3.24 0-1.44.62-2.2.44-3.06-.35C2.79 15.25 3.51 7.59 9.05 7.31c1.35.07 2.29.74 3.08.81 1.18-.24 2.31-.93 3.57-.84 1.51.12 2.65.72 3.4 1.8-3.12 1.87-2.38 5.98.48 7.13-.57 1.5-1.31 2.99-2.54 4.08zM12.03 7.25C11.88 5.02 13.69 3.18 15.74 3c.28 2.58-2.34 4.52-3.71 4.25z"/></svg>;
}

export default function AccountForm() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [mode, setMode] = useState("signin");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [whatsappNumber, setWhatsappNumber] = useState("");
  const [address, setAddress] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [profileMessage, setProfileMessage] = useState("");
  const [resetMessage, setResetMessage] = useState("");
  const [pendingProviderCredential, setPendingProviderCredential] = useState(null);
  const [orders, setOrders] = useState([]);

  useEffect(() => {
    if (!user || typeof window === "undefined") return;
    const returnTo = new URLSearchParams(window.location.search).get("returnTo");
    if (returnTo?.startsWith("/")) router.replace(returnTo);
  }, [user, router]);

  useEffect(() => {
    if (!user || !clientDb) return;
    return onSnapshot(query(collection(clientDb, "orders"), where("userId", "==", user.uid)), (snapshot) => {
      setOrders(snapshot.docs.map((item) => ({ id: item.id, ...item.data() })).sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0)));
    }, () => setOrders([]));
  }, [user]);

  useEffect(() => {
    if (!user || !clientDb) return;
    return onSnapshot(doc(clientDb, "users", user.uid), (snapshot) => {
      if (snapshot.exists()) {
        setName(snapshot.data().name || user.displayName || "");
        setWhatsappNumber(snapshot.data().whatsappNumber || "");
        setAddress(snapshot.data().address || "");
      } else if (user.displayName) setName(user.displayName);
    }, () => setProfileMessage("We couldn’t load your saved details."));
  }, [user]);

  const submit = async (event) => {
    event.preventDefault(); setBusy(true); setError("");
    try {
      if (mode === "create") {
        const credential = await createUserWithEmailAndPassword(clientAuth, email.trim(), password);
        if (name.trim()) await updateProfile(credential.user, { displayName: name.trim() });
        const response = await fetch("/api/profile", { method: "POST", headers: { "Content-Type": "application/json", Authorization: `Bearer ${await credential.user.getIdToken()}` }, body: JSON.stringify({ name, whatsappNumber, address }) });
        const body = await response.json();
        if (!response.ok) throw new Error(body.error || "Your account was created, but we couldn’t save your WhatsApp number. Please save it from your account page.");
      } else {
        const credential = await signInWithEmailAndPassword(clientAuth, email.trim(), password);
        if (pendingProviderCredential) {
          await linkWithCredential(credential.user, pendingProviderCredential);
          setPendingProviderCredential(null);
          setProfileMessage("Google has been linked to this account. You can now use either sign-in method.");
        }
      }
    } catch (cause) { setError(String(cause.message || "").includes("string did not match") ? "Firebase authentication is misconfigured in this deployment. Check the NEXT_PUBLIC_FIREBASE_* environment variables." : cause.code === "auth/email-already-in-use" ? "That email already has an account. Sign in instead." : cause.code === "auth/invalid-credential" ? "Email or password is incorrect." : cause.message || "We couldn’t complete that request."); }
    finally { setBusy(false); }
  };

  const signInWithSocialProvider = async (providerName) => {
    setBusy(true); setError("");
    try {
      const provider = providerName === "google" ? new GoogleAuthProvider() : new OAuthProvider("apple.com");
      if (providerName === "apple") {
        provider.addScope("email");
        provider.addScope("name");
      }
      await signInWithPopup(clientAuth, provider);
    } catch (cause) {
      const messages = {
        "auth/popup-closed-by-user": "The sign-in window was closed before finishing.",
        "auth/popup-blocked": "Your browser blocked the sign-in window. Allow pop-ups for this site and try again.",
        "auth/operation-not-allowed": `Enable ${providerName === "google" ? "Google" : "Apple"} in Firebase Authentication to use this option.`,
        "auth/account-exists-with-different-credential": "An account already exists with this email. Sign in with its original method first.",
      };
      if (cause.code === "auth/account-exists-with-different-credential") {
        const credential = providerName === "google" ? GoogleAuthProvider.credentialFromError(cause) : OAuthProvider.credentialFromError(cause);
        setPendingProviderCredential(credential);
        setMode("signin");
        setEmail(cause.customData?.email || email);
        setError("This email already has an account. Sign in with your email and password below to link this provider.");
      } else setError(String(cause.message || "").includes("string did not match") ? "Firebase authentication is misconfigured in this deployment. Check the NEXT_PUBLIC_FIREBASE_* environment variables." : messages[cause.code] || cause.message || "We couldn’t complete social sign-in.");
    } finally { setBusy(false); }
  };

  const resetPassword = async () => {
    setError(""); setResetMessage("");
    if (!email.trim()) { setError("Enter your email address first, then choose reset password."); return; }
    setBusy(true);
    try { await sendPasswordResetEmail(clientAuth, email.trim()); setResetMessage("Password reset email sent. Check your inbox and spam folder."); } catch (cause) { setError(cause.code === "auth/user-not-found" ? "No account was found with that email." : "We couldn’t send a reset email. Check the address and try again."); } finally { setBusy(false); }
  };

  const saveDetails = async (event) => {
    event.preventDefault(); setBusy(true); setProfileMessage("");
    try {
      await updateProfile(user, { displayName: name.trim() });
      const response = await fetch("/api/profile", { method: "POST", headers: { "Content-Type": "application/json", Authorization: `Bearer ${await user.getIdToken()}` }, body: JSON.stringify({ name, whatsappNumber, address }) });
      const body = await response.json();
      if (!response.ok) throw new Error(body.error || "We couldn’t save your details.");
      setProfileMessage("Your details and delivery address are saved.");
    } catch (cause) { setProfileMessage(cause.message || "We couldn’t save your details."); }
    finally { setBusy(false); }
  };

  return <><MarketplaceHeader/><main className="account-page"><section className="account-card"><div className="account-mark"><UserRound size={23}/></div><span className="eyebrow market-eyebrow"><i/> STOCKLY ACCOUNT</span><h1>{user ? `Hello${user.displayName ? `, ${user.displayName}` : ""}.` : mode === "create" ? "Create your account." : "Welcome back."}</h1>
    {loading ? <p>Checking your account…</p> : user ? <><p>You’re signed in as <b>{user.email}</b>. Your account lets you save orders and receive custom order quotes.</p><div className="account-actions"><Link className="primary-button" href="/">Continue shopping <ArrowRight size={17}/></Link><Link className="simple-link" href="/cart">View basket</Link><button className="account-signout" type="button" onClick={() => signOut(clientAuth)}>Sign out</button></div><section className="profile-details"><h2>Your details</h2><p className="profile-hint">Keep your contact and delivery details up to date for orders.</p><form className="account-form" onSubmit={saveDetails}><label>Full name<div className="input-with-icon"><UserRound size={17}/><input value={name} onChange={(event) => setName(event.target.value)} autoComplete="name" required placeholder="Your name"/></div></label><label>WhatsApp number<div className="input-with-icon"><span className="whatsapp-input-mark">W</span><input type="tel" value={whatsappNumber} onChange={(event) => setWhatsappNumber(event.target.value)} autoComplete="tel" minLength={7} maxLength={25} required placeholder="+234 803 123 4567"/></div><small className="field-support">Include your country code, for example +234.</small></label><label>Delivery address<div className="input-with-icon"><input className="address-input" value={address} onChange={(event) => setAddress(event.target.value)} autoComplete="street-address" required minLength={8} maxLength={300} placeholder="House number, street, area, city"/></div><small className="field-support">Enter the address where you usually want orders delivered.</small></label><button className="primary-button account-submit" disabled={busy}>{busy ? "Saving…" : "Save details"}</button>{profileMessage && <p className="profile-message" role="status">{profileMessage}</p>}</form></section><section className="account-orders"><h2>Your orders</h2>{orders.length ? orders.map((order) => <Link className="account-order" href={`/orders/${order.id}`} key={order.id}><span><b>Order {order.id.slice(0, 8)}</b><small>{order.items?.length || 0} item types · ₦{Number(order.total || 0).toLocaleString("en-NG")}</small></span><span>{order.status?.replaceAll("_", " ") || "Processing"} <ArrowRight size={14}/></span></Link>) : <p>Your orders will appear here after checkout.</p>}</section></> : !firebaseConfigured ? <div className="setup-notice"><b>Account sign-in is waiting for Firebase setup.</b><p>Add the browser Firebase settings from <code>.env.example</code> to <code>.env.local</code>, then enable your preferred providers in Firebase Authentication.</p></div> : <form className="account-form" onSubmit={submit}>
      <div className="social-auth-buttons">
        <button type="button" className="social-auth-button" onClick={() => signInWithSocialProvider("google")} disabled={busy}><span className="google-mark" aria-hidden="true">G</span> Continue with Google</button>
        <button type="button" className="social-auth-button" onClick={() => signInWithSocialProvider("apple")} disabled={busy}><AppleLogo/> Continue with Apple</button>
      </div>
      <div className="social-auth-divider"><span>or use email</span></div>
      {mode === "create" && <><label>Full name<div className="input-with-icon"><UserRound size={17}/><input value={name} onChange={(event) => setName(event.target.value)} autoComplete="name" required placeholder="Your name"/></div></label><label>WhatsApp number<div className="input-with-icon"><span className="whatsapp-input-mark">W</span><input type="tel" value={whatsappNumber} onChange={(event) => setWhatsappNumber(event.target.value)} autoComplete="tel" minLength={7} maxLength={25} required placeholder="+234 803 123 4567"/></div><small className="field-support">We’ll use this number to send custom order prices and delivery updates you request.</small></label><label>Delivery address<div className="input-with-icon"><input className="address-input" value={address} onChange={(event) => setAddress(event.target.value)} autoComplete="street-address" required minLength={8} maxLength={300} placeholder="House number, street, area, city"/></div><small className="field-support">You can update this any time from your profile.</small></label></>}
      <label>Email address<div className="input-with-icon"><Mail size={17}/><input type="email" value={email} onChange={(event) => setEmail(event.target.value)} autoComplete="email" required placeholder="you@example.com"/></div></label>
      <label>Password<div className="input-with-icon"><LockKeyhole size={17}/><input type="password" minLength={6} value={password} onChange={(event) => setPassword(event.target.value)} autoComplete={mode === "create" ? "new-password" : "current-password"} required placeholder="At least 6 characters"/></div></label>{mode === "signin" && <button type="button" className="password-reset-link" onClick={resetPassword} disabled={busy}>Forgot your password?</button>}
      {error && <p className="form-error" role="alert">{error}</p>}{resetMessage && <p className="profile-message" role="status">{resetMessage}</p>}<button className="primary-button account-submit" disabled={busy}>{busy ? <><LoaderCircle className="spin" size={17}/> Please wait…</> : <>{mode === "create" ? "Create account" : "Sign in"} <ArrowRight size={17}/></>}</button>
      <p className="account-switch">{mode === "create" ? "Already have an account?" : "New to Stockly?"} <button type="button" onClick={() => { setMode(mode === "create" ? "signin" : "create"); setError(""); }}>{mode === "create" ? "Sign in" : "Create an account"}</button></p>
    </form>}
  </section></main></>;
}
