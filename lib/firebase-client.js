"use client";

import { getApp, getApps, initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const config = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};
const configured = Object.values(config).every((value) => value && !value.startsWith("YOUR_"));
const app = configured ? (getApps().length ? getApp() : initializeApp(config)) : null;

export const firebaseConfigured = Boolean(app);
export const clientAuth = app ? getAuth(app) : null;
export const clientDb = app ? getFirestore(app) : null;
