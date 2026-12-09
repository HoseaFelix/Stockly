"use client";

import Image from "next/image";
import Link from "next/link";
import { ShoppingBasket, UserRound } from "lucide-react";
import { useAuth } from "./AuthProvider";
import { useCart } from "./CartProvider";

export default function MarketplaceHeader() {
  const { user } = useAuth();
  const { count } = useCart();
  return <header className="market-header"><div className="market-header-inner">
    <Link href="/" className="market-brand"><Image src="/stockly-icon.png" alt="" width={38} height={38}/><span>stockly</span></Link>
    <nav className="market-nav" aria-label="Main navigation"><Link href="/">Shop</Link><Link href="/#market-goods">Local market</Link><Link href="/stores">Stores</Link><Link href="/custom-order">Custom order</Link></nav>
    <div className="header-actions"><Link href="/account" className="header-account"><UserRound size={17}/><span>{user ? "Account" : "Sign in"}</span></Link><Link href="/cart" className="header-cart" aria-label={`Cart with ${count} items`}><ShoppingBasket size={19}/><span>Basket</span><b>{count}</b></Link></div>
  </div></header>;
}
