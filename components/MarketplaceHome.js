"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, ArrowUpRight, Search, ShieldCheck, Truck } from "lucide-react";
import MarketplaceHeader from "./MarketplaceHeader";
import ProductCard, { EmptyProducts } from "./ProductCard";
import { getAllStoreGoods, marketCategories, marketGoods, stores } from "../data/catalog";

const normalizeSearch = (value) => value.normalize("NFKD").toLowerCase().trim();

export default function MarketplaceHome() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All goods");
  const allProducts = [...marketGoods.map((good) => ({ ...good, source: "market", storeName: "Local market" })), ...getAllStoreGoods()];
  const term = normalizeSearch(query);
  const filtered = allProducts.filter((product) => {
    const matchesCategory = category === "All goods" || product.category === category;
    const searchable = normalizeSearch(`${product.name} ${product.storeName}`);
    const matchesQuery = !term || searchable.includes(term);
    return matchesCategory && matchesQuery;
  });

  return <><MarketplaceHeader/><main className="marketplace-page">
    <section className="market-hero"><div className="market-hero-copy"><span className="eyebrow market-eyebrow"><i/> GOOD FOOD, CLOSE TO HOME</span><h1>Your market.<br/><em>Your stores.</em><br/>One easy shop.</h1><p>Fresh vegetables, local market favourites, and everyday supermarket goods, delivered around Osogbo.</p><div className="hero-trust"><span><Truck size={17}/> Delivery to your door</span><span><ShieldCheck size={17}/> Clear product prices</span></div></div>
      <div className="market-hero-art"><div className="market-art-photo"/><div className="market-art-note"><b>Fresh picks, today.</b><span>Local market goods</span></div><span className="market-art-stamp">GOOD<br/>THINGS<br/>GROW</span></div></section>
    <section className="shop-search-section" aria-label="Search all products"><div className="shop-search"><Search size={20}/><input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search vegetables, groceries, stores..." aria-label="Search products and stores"/><span>⌘ K</span></div><p aria-live="polite">{query ? `${filtered.length} ${filtered.length === 1 ? "item" : "items"} found as you type.` : "Search local market goods and supermarket products in one place."}</p>{query && <div className="search-live-results" aria-label="Matching products">{filtered.length ? <div className="product-grid">{filtered.map((product) => <ProductCard product={product} key={`live-${product.id}`}/>)}</div> : <EmptyProducts/>}</div>}</section>
    <section className={`catalogue-section${query ? " searching" : ""}`} id="market-goods"><div className="catalogue-heading"><div><span className="eyebrow market-eyebrow"><i/> FROM OUR LOCAL MARKETS</span><h2>Market goods, picked fresh.</h2><p>Vegetables, fruit, staples and more. Tell us what belongs in your basket.</p></div><Link className="simple-link" href="/stores">Browse stores <ArrowRight size={16}/></Link></div>
      {!query && <div className="category-chips"><button type="button" className={category === "All goods" ? "active" : ""} onClick={() => setCategory("All goods")}>All goods</button>{marketCategories.map((item) => <button type="button" className={category === item ? "active" : ""} key={item} onClick={() => setCategory(item)}>{item}</button>)}</div>}
      {!query && (filtered.length ? <div className="product-grid">{filtered.map((product) => <ProductCard product={product} key={product.id}/>)}</div> : <EmptyProducts/>)}
    </section>
    {!query && <section className="store-preview-section"><div className="store-preview-heading"><div><span className="eyebrow market-eyebrow"><i/> GOOD THINGS FROM GOOD STORES</span><h2>Shop your favourite stores.</h2><p>Browse supermarkets around Osogbo. Each store has its own storefront.</p></div><Link className="simple-link" href="/stores">All stores <ArrowRight size={16}/></Link></div><div className="store-preview-grid">{stores.map((store) => <Link href={`/stores/${store.slug || store.id}`} className="store-preview" key={store.id}><div className="store-preview-image" style={{ backgroundImage: `linear-gradient(180deg,transparent,#17352875),url("${store.banner}")` }}><span>{store.goods.length} products</span></div><div><span className="store-area">{store.area}</span><h3>{store.name}</h3><p>{store.tagline}</p><ArrowUpRight size={17}/></div></Link>)}</div></section>}
    <section className="market-cta"><div><span>CAN’T FIND WHAT YOU NEED?</span><h2>Send us your list.<br/>We’ll check the market.</h2><p>Tell us what you’re looking for. We’ll check availability and send the price to your WhatsApp.</p></div><Link href="/custom-order" className="market-cta-button">Request a custom order <ArrowRight size={17}/></Link></section>
    <footer className="market-footer"><Link href="/" className="market-brand"><Image className="footer-brand-image" src="https://res.cloudinary.com/qvcdjpry/image/upload/v1798222644/stockly-migration/public/stockly-icon-ca044a1c1f0a8fbe.png" alt="" width={28} height={28}/><span>stockly</span></Link><p>Good groceries, brought closer.</p><div><Link href="/stores">Stores</Link><Link href="/account">Your account</Link><Link href="/privacy">Privacy</Link></div><small>© 2026 Stockly · Osogbo, Osun State</small></footer>
  </main></>;
}
