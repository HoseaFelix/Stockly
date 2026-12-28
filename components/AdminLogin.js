"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { signInWithEmailAndPassword, sendPasswordResetEmail } from "firebase/auth";
import { ArrowRight, LoaderCircle, LockKeyhole, Mail } from "lucide-react";
import AdminNav from "./AdminNav";
import { useAuth } from "./AuthProvider";
import { clientAuth, firebaseConfigured } from "../lib/firebase-client";

export default function AdminLogin() {
  const router = useRouter();
  const { user, loading } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  useEffect(() => { if (!loading && user) router.replace("/admin"); }, [loading, user, router]);
  const submit = async (event) => {
    event.preventDefault(); setBusy(true); setError(""); setMessage("");
    try { await signInWithEmailAndPassword(clientAuth, email.trim(), password); router.replace("/admin"); }
    catch (cause) { setError(String(cause.message || "").includes("string did not match") ? "Firebase authentication is misconfigured in this deployment. Check the NEXT_PUBLIC_FIREBASE_* environment variables and redeploy." : cause.code === "auth/invalid-credential" ? "Email or password is incorrect." : cause.message || "Admin sign-in failed."); setBusy(false); }
  };
  const reset = async () => {
    setError(""); setMessage("");
    if (!email.trim()) { setError("Enter your admin email first."); return; }
    setBusy(true);
    try { await sendPasswordResetEmail(clientAuth, email.trim()); setMessage("Password reset email sent. Check your inbox and spam folder."); } catch { setError("We couldn’t send a reset email for that address."); } finally { setBusy(false); }
  };
  return <><AdminNav/><main className="admin-login-page"><section className="admin-login-card"><span className="admin-login-mark">SK</span><span className="eyebrow market-eyebrow"><i/> PRIVATE OPERATIONS</span><h1>Admin <em>sign in.</em></h1><p>Use your Stockly admin email and password to access operations.</p>{!firebaseConfigured && <div className="setup-notice"><b>Firebase is not configured for this deployment.</b><small>Set the NEXT_PUBLIC_FIREBASE_* variables in your hosting provider and redeploy.</small></div>}<form onSubmit={submit}><label>Email address<div className="input-with-icon"><Mail size={17}/><input type="email" value={email} onChange={(event) => setEmail(event.target.value)} required autoComplete="email" placeholder="admin@example.com"/></div></label><label>Password<div className="input-with-icon"><LockKeyhole size={17}/><input type="password" value={password} onChange={(event) => setPassword(event.target.value)} required autoComplete="current-password" placeholder="Your password"/></div></label><button className="primary-button" disabled={busy || !firebaseConfigured}>{busy ? <><LoaderCircle className="spin" size={17}/> Signing in…</> : <>Sign in to admin <ArrowRight size={17}/></>}</button><button type="button" className="password-reset-link" onClick={reset} disabled={busy}>Forgot your password?</button>{error && <p className="form-error" role="alert">{error}</p>}{message && <p className="profile-message" role="status">{message}</p>}</form></section></main></>;
}
