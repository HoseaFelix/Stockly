"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Search, Store } from "lucide-react";
import MarketplaceHeader from "./MarketplaceHeader";
import { EmptyProducts } from "./ProductCard";
import { stores } from "../data/catalog";

export default function StoresBrowser() {
  const [query, setQuery] = useState("");
  const filteredStores = useMemo(() => {
    const term = query.trim().toLowerCase();
    return stores.filter((store) => `${store.name} ${store.area} ${store.tagline}`.toLowerCase().includes(term));
  }, [query]);

  return <><MarketplaceHeader/><main className="stores-page"><div className="stores-title"><div><span className="eyebrow market-eyebrow"><i/> OSOGBO STORES</span><h1>Pick a store.<br/><em>Browse their goods.</em></h1><p>Every store has its own Stockly storefront. Choose one to see what they have.</p></div><div className="stores-title-badge"><Store size={20}/><span>Stockly stores</span><b>{filteredStores.length}</b></div></div>
    <div className="stores-search"><Search size={19}/><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Find a store by name or area..." aria-label="Search stores"/><span>{filteredStores.length} stores</span></div>
    {filteredStores.length ? <div className="store-directory-grid">{filteredStores.map((store) => <Link href={`/stores/${store.slug || store.id}`} className="store-directory-card" key={store.id}>
      <div className="store-directory-image" style={{ backgroundImage: `linear-gradient(0deg,#102a2290,transparent 70%),url("${store.banner}")` }}><span>{store.area}</span></div>
      <div className="store-directory-info"><div><span className="store-area">STOCKLY STOREFRONT</span><h2>{store.name}</h2><p>{store.tagline}</p></div><span className="store-goods-count">{store.goods.length} goods <b>↗</b></span></div>
    </Link>)}</div> : <EmptyProducts message="No stores match that search."/>}
  </main></>;
}
