"use client";

import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { onAuthStateChanged, signOut } from "firebase/auth";
import { clientAuth, firebaseConfigured } from "../lib/firebase-client";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!clientAuth) { setLoading(false); return undefined; }
    return onAuthStateChanged(clientAuth, (nextUser) => { setUser(nextUser); setLoading(false); });
  }, []);

  const value = useMemo(() => ({ user, loading, configured: firebaseConfigured, signOut: () => clientAuth ? signOut(clientAuth) : Promise.resolve() }), [user, loading]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used inside AuthProvider");
  return context;
}
