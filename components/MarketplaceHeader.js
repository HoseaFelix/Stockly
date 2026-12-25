"use client";

import Image from "next/image";
import Link from "next/link";
import { Menu, ShoppingBasket, UserRound, X } from "lucide-react";
import { useState } from "react";
import { useAuth } from "./AuthProvider";
import { useCart } from "./CartProvider";

export default function MarketplaceHeader() {
  const { user } = useAuth();
  const { count } = useCart();
  const [menuOpen, setMenuOpen] = useState(false);
  return <header className="market-header"><div className="market-header-inner">
    <Link href="/" className="market-brand"><Image src="https://res.cloudinary.com/qvcdjpry/image/upload/v1798222644/stockly-migration/public/stockly-icon-ca044a1c1f0a8fbe.png" alt="" width={38} height={38}/><span>stockly</span></Link>
    <button className="menu-toggle" type="button" aria-label={menuOpen ? "Close navigation" : "Open navigation"} aria-expanded={menuOpen} aria-controls="main-navigation" onClick={() => setMenuOpen(!menuOpen)}>{menuOpen ? <X size={22}/> : <Menu size={22}/>}</button>
    <nav id="main-navigation" className={`market-nav${menuOpen ? " market-nav-open" : ""}`} aria-label="Main navigation"><Link onClick={() => setMenuOpen(false)} href="/">Shop</Link><Link onClick={() => setMenuOpen(false)} href="/#market-goods">Local market</Link><Link onClick={() => setMenuOpen(false)} href="/stores">Stores</Link><Link onClick={() => setMenuOpen(false)} href="/about">About us</Link><Link onClick={() => setMenuOpen(false)} href="/custom-order">Custom order</Link><Link className="mobile-profile-link" onClick={() => setMenuOpen(false)} href="/account"><UserRound size={16}/>{user ? "Profile & account" : "Sign in / profile"}</Link></nav>
    <div className="header-actions"><Link href="/account" className="header-account"><UserRound size={17}/><span>{user ? "Profile" : "Sign in"}</span></Link><Link href="/cart" className="header-cart" aria-label={`Cart with ${count} items`}><ShoppingBasket size={19}/><span>Basket</span><b>{count}</b></Link></div>
  </div></header>;
}
