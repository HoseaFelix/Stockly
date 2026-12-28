"use client";

import { useState } from "react";
import { Check, Minus, Plus, ShoppingBasket } from "lucide-react";
import { useCart } from "./CartProvider";
import { getGoodVariant } from "../data/catalog";

export function formatRange(range) {
  if (!range || (range.min == null && range.max == null)) return "";
  const format = (value) => `₦${Number(value).toLocaleString("en-NG")}`;
  if (range.min != null && range.max != null) return `${format(range.min)} – ${format(range.max)}`;
  return `${format(range.min ?? range.max)}${range.min != null ? "+" : ""}`;
}

export default function ProductCard({ product, compact = false }) {
  const { add } = useCart();
  const [selectedVariantId, setSelectedVariantId] = useState(product.variants?.[0]?.id);
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);
  const selectedVariant = getGoodVariant(product, selectedVariantId);
  const price = selectedVariant ? `₦${selectedVariant.price.toLocaleString("en-NG")}` : formatRange(product.priceRange);
  const displayImage = selectedVariant?.image || product.image;
  const addSelectedQuantity = () => {
    if (added) return;
    for (let quantityIndex = 0; quantityIndex < quantity; quantityIndex += 1) add(product.id, selectedVariant?.id);
    setAdded(true);
    window.setTimeout(() => setAdded(false), 3000);
  };
  return <article className={`product-card${compact ? " product-card-compact" : ""}`}>
    <div className="product-photo" role="img" aria-label={product.name} style={{ backgroundImage: `url("${displayImage}")` }}/>
    <div className="product-info"><span className="product-category">{product.category}</span><h3>{product.name}</h3><p>{selectedVariant?.label || product.unit}</p>
      {product.variants?.length > 1 && <div className="product-variants" aria-label={`Choose a size or pack for ${product.name}`}>{product.variants.map((item) => <button type="button" className={item.id === selectedVariant?.id ? "active" : ""} key={item.id} onClick={() => setSelectedVariantId(item.id)}>{item.label}</button>)}</div>}
      <div className="product-buy-row"><span className="product-price" aria-label={price ? `Price ${price} each` : "Price to be added"}>{price || <span className="price-pending">Price to be added</span>}</span><div className="product-action-group"><div className="product-quantity" aria-label={`Quantity for ${product.name}`}><button type="button" onClick={() => setQuantity((current) => Math.max(1, current - 1))} aria-label={`Decrease ${product.name} quantity`}><Minus size={13}/></button><span>{quantity}</span><button type="button" onClick={() => setQuantity((current) => Math.min(99, current + 1))} aria-label={`Increase ${product.name} quantity`}><Plus size={13}/></button></div><button type="button" className={`add-product${added ? " added" : ""}`} disabled={added} onClick={addSelectedQuantity} aria-label={added ? "Added to basket" : `Add ${quantity} ${product.name}${selectedVariant ? `, ${selectedVariant.label}` : ""} to basket`}>{added ? <Check size={18}/> : <Plus size={18}/>}</button></div></div>
      {added && <div className="added-toast" role="status" aria-live="polite"><Check size={13}/> Added to cart</div>}
      <div className="product-source">{product.source === "store" ? product.storeName : product.storeName || "Local market"}</div>
    </div>
  </article>;
}

export function EmptyProducts({ message = "No products found. Try another search." }) {
  return <div className="empty-products"><ShoppingBasket size={24}/><p>{message}</p></div>;
}
