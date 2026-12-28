"use client";

import { getApp, getApps, initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const cleanEnv = (value) => String(value || "").trim().replace(/^['"]|['"]$/g, "");
const config = {
  apiKey: cleanEnv(process.env.NEXT_PUBLIC_FIREBASE_API_KEY),
  authDomain: cleanEnv(process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN).replace(/^https?:\/\//i, "").replace(/\/$/, ""),
  projectId: cleanEnv(process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID),
  appId: cleanEnv(process.env.NEXT_PUBLIC_FIREBASE_APP_ID),
};
const configured = Object.values(config).every((value) => value && !value.startsWith("YOUR_"));
const app = configured ? (getApps().length ? getApp() : initializeApp(config)) : null;

export const firebaseConfigured = Boolean(app);
export const clientAuth = app ? getAuth(app) : null;
export const clientDb = app ? getFirestore(app) : null;
