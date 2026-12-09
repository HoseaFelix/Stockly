"use client";

import Link from "next/link";
import { ArrowLeft, Minus, Plus, Trash2 } from "lucide-react";
import MarketplaceHeader from "./MarketplaceHeader";
import { useCart } from "./CartProvider";
import { findGood } from "../data/catalog";
import { formatRange } from "./ProductCard";

export default function CartPage() {
  const cart = useCart();
  const lines = cart.items.map((item) => ({ ...item, product: findGood(item.id) })).filter((item) => item.product);
  return <><MarketplaceHeader/><main className="cart-page"><div className="cart-heading"><div><span className="eyebrow market-eyebrow"><i/> YOUR BASKET</span><h1>Good things, <em>gathered.</em></h1></div><Link className="simple-link" href="/"><ArrowLeft size={16}/> Keep shopping</Link></div>
    {!lines.length ? <div className="empty-cart"><div className="empty-basket-mark">S</div><h2>Your basket is empty.</h2><p>Start with fresh market goods or find a favourite at one of our stores.</p><Link className="primary-button" href="/">Browse the catalogue</Link></div> : <div className="cart-layout"><section className="cart-lines">{lines.map(({ id, quantity, product }) => <article className="cart-line" key={id}><div className="cart-line-image" style={{ backgroundImage: `url("${product.image}")` }}/><div className="cart-line-info"><span>{product.source === "store" ? product.storeName : "Local market"}</span><h2>{product.name}</h2><p>{product.unit}</p><b>{formatRange(product.priceRange) || <em>Price to be added</em>}</b></div><div className="quantity-control"><button type="button" aria-label={`Remove one ${product.name}`} onClick={() => cart.setQuantity(id, quantity - 1)}><Minus size={15}/></button><span>{quantity}</span><button type="button" aria-label={`Add one ${product.name}`} onClick={() => cart.setQuantity(id, quantity + 1)}><Plus size={15}/></button></div><button className="remove-line" type="button" aria-label={`Remove ${product.name}`} onClick={() => cart.remove(id)}><Trash2 size={17}/></button></article>)}</section>
      <aside className="cart-summary"><span className="eyebrow market-eyebrow"><i/> ORDER SUMMARY</span><h2>{cart.count} items in your basket</h2><p>Final prices are confirmed before checkout.</p><div className="summary-total"><span>Subtotal</span><b>Prices to be added</b></div><Link href="/checkout" className="primary-button cart-checkout">Continue to checkout</Link><small>Secure payment through OPay when checkout is available.</small></aside></div>}
  </main></>;
}
