"use client";

import Link from "next/link";
import { signOut } from "firebase/auth";
import { useAuth } from "./AuthProvider";
import { clientAuth } from "../lib/firebase-client";

export default function AdminNav() {
  const { user } = useAuth();
  return <header className="admin-nav"><div className="admin-nav-inner"><Link href="/admin" className="admin-nav-brand"><span>SK</span><b>Stockly Admin</b></Link><nav aria-label="Admin navigation"><Link href="/admin">Overview</Link><Link href="/admin/orders">Order history</Link><Link href="/admin#customers">Customers</Link><Link href="/rider">Rider console</Link><Link href="/">Storefront</Link></nav>{user ? <button type="button" className="admin-signout" onClick={() => signOut(clientAuth)}>Sign out</button> : <Link href="/admin/login" className="admin-signout">Admin sign in</Link>}</div></header>;
}
