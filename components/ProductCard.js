"use client";

import { Plus, ShoppingBasket } from "lucide-react";
import { useCart } from "./CartProvider";

export function formatRange(range) {
  if (!range || (range.min == null && range.max == null)) return "";
  const format = (value) => `₦${Number(value).toLocaleString("en-NG")}`;
  if (range.min != null && range.max != null) return `${format(range.min)} – ${format(range.max)}`;
  return `${format(range.min ?? range.max)}${range.min != null ? "+" : ""}`;
}

export default function ProductCard({ product, compact = false }) {
  const { add } = useCart();
  const price = formatRange(product.priceRange);
  return <article className={`product-card${compact ? " product-card-compact" : ""}`}>
    <div className="product-photo" role="img" aria-label={product.name} style={{ backgroundImage: `url("${product.image}")` }}/>
    <div className="product-info"><span className="product-category">{product.category}</span><h3>{product.name}</h3><p>{product.unit}</p>
      <div className="product-buy-row"><span className="product-price" aria-label={price ? `Price range ${price}` : "Price to be added"}>{price || <span className="price-pending">Price to be added</span>}</span><button type="button" className="add-product" onClick={() => add(product.id)} aria-label={`Add ${product.name} to basket`}><Plus size={18}/></button></div>
      <div className="product-source">{product.source === "store" ? product.storeName : product.storeName || "Local market"}</div>
    </div>
  </article>;
}

export function EmptyProducts({ message = "No products found. Try another search." }) {
  return <div className="empty-products"><ShoppingBasket size={24}/><p>{message}</p></div>;
}
