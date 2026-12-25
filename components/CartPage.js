"use client";

import Link from "next/link";
import { ArrowLeft, Minus, Plus, Trash2 } from "lucide-react";
import MarketplaceHeader from "./MarketplaceHeader";
import { useCart } from "./CartProvider";
import { findGood, getGoodVariant } from "../data/catalog";
import { formatRange } from "./ProductCard";

export default function CartPage() {
  const cart = useCart();
  const lines = cart.items.map((item) => {
    const product = findGood(item.id);
    return { ...item, product, variant: getGoodVariant(product, item.variantId) };
  }).filter((item) => item.product);
  const subtotalReady = lines.length > 0 && lines.every((item) => Number.isFinite(item.variant?.price));
  const subtotal = subtotalReady ? lines.reduce((sum, item) => sum + item.variant.price * item.quantity, 0) : null;
  return <><MarketplaceHeader/><main className="cart-page"><div className="cart-heading"><div><span className="eyebrow market-eyebrow"><i/> YOUR BASKET</span><h1>Good things, <em>gathered.</em></h1></div><Link className="simple-link" href="/"><ArrowLeft size={16}/> Keep shopping</Link></div>
    {!lines.length ? <div className="empty-cart"><div className="empty-basket-mark">S</div><h2>Your basket is empty.</h2><p>Start with fresh market goods or find a favourite at one of our stores.</p><Link className="primary-button" href="/">Browse the catalogue</Link></div> : <div className="cart-layout"><section className="cart-lines">{lines.map(({ id, variantId, quantity, product, variant }) => <article className="cart-line" key={`${id}-${variantId || "default"}`}><div className="cart-line-image" style={{ backgroundImage: `url("${variant?.image || product.image}")` }}/><div className="cart-line-info"><span>{product.source === "store" ? product.storeName : "Local market"}</span><h2>{product.name}</h2><p>{variant?.label || product.unit}</p><b>{variant ? `₦${(variant.price * quantity).toLocaleString("en-NG")}` : formatRange(product.priceRange) || <em>Price to be added</em>}</b></div><div className="quantity-control"><button type="button" aria-label={`Remove one ${product.name}`} onClick={() => cart.setQuantity(id, quantity - 1, variantId)}><Minus size={15}/></button><span>{quantity}</span><button type="button" aria-label={`Add one ${product.name}`} onClick={() => cart.setQuantity(id, quantity + 1, variantId)}><Plus size={15}/></button></div><button className="remove-line" type="button" aria-label={`Remove ${product.name}`} onClick={() => cart.remove(id, variantId)}><Trash2 size={17}/></button></article>)}</section>
      <aside className="cart-summary"><span className="eyebrow market-eyebrow"><i/> ORDER SUMMARY</span><h2>{cart.count} items in your basket</h2><p>Final prices are confirmed before checkout.</p><div className="summary-total"><span>Subtotal</span><b>{subtotal == null ? "Prices to be added" : `₦${subtotal.toLocaleString("en-NG")}`}</b></div><Link href="/checkout" className="primary-button cart-checkout">Continue to checkout</Link><small>Secure payment through OPay when checkout is available.</small></aside></div>}
  </main></>;
}
