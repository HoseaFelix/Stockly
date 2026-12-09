"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Search } from "lucide-react";
import MarketplaceHeader from "./MarketplaceHeader";
import ProductCard, { EmptyProducts } from "./ProductCard";

export default function StoreFrontBrowser({ store }) {
  const [query, setQuery] = useState("");
  const categories = [...new Set(store.goods.map((good) => good.category))];
  const [category, setCategory] = useState("All goods");
  const goods = useMemo(() => store.goods.filter((good) => {
    const matchesCategory = category === "All goods" || good.category === category;
    const term = query.trim().toLowerCase();
    return matchesCategory && (!term || `${good.name} ${good.category} ${good.description}`.toLowerCase().includes(term));
  }).map((good) => ({ ...good, source: "store", storeName: store.name, storeId: store.id })), [store, category, query]);

  return <><MarketplaceHeader/><main className="store-front-page">
    <Link className="simple-link" href="/stores"><ArrowLeft size={16}/> All stores</Link>
    <section className="store-front-hero" style={{ backgroundImage: `linear-gradient(90deg,#102a22e8,#102a2250),url("${store.banner}")` }}><div><span>{store.area} · STOCKLY STOREFRONT</span><h1>{store.name}</h1><p>{store.tagline}</p></div><div className="store-front-count"><b>{store.goods.length}</b><span>goods listed</span></div></section>
    <section className="store-front-catalogue"><div className="catalogue-heading"><div><span className="eyebrow market-eyebrow"><i/> SHOP THIS STORE</span><h2>Goods from {store.name}.</h2><p>Browse this store’s catalogue, or search its products.</p></div></div>
      <div className="stores-search"><Search size={19}/><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder={`Search ${store.name}...`} aria-label={`Search ${store.name} products`}/><span>{goods.length} items</span></div>
      <div className="category-chips"><button type="button" className={category === "All goods" ? "active" : ""} onClick={() => setCategory("All goods")}>All goods</button>{categories.map((item) => <button type="button" className={category === item ? "active" : ""} key={item} onClick={() => setCategory(item)}>{item}</button>)}</div>
      {goods.length ? <div className="product-grid">{goods.map((good) => <ProductCard product={good} key={good.id}/>)}</div> : <EmptyProducts message={`No products at ${store.name} match that search.`}/>}
    </section>
  </main></>;
}
