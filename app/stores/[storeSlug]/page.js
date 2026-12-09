import { notFound } from "next/navigation";
import StoreFrontBrowser from "../../../components/StoreFrontBrowser";
import { stores } from "../../../data/catalog";

const getStore = (slug) => stores.find((store) => (store.slug || store.id) === slug);

export function generateStaticParams() {
  return stores.map((store) => ({ storeSlug: store.slug || store.id }));
}

export async function generateMetadata({ params }) {
  const { storeSlug } = await params;
  const store = getStore(storeSlug);
  return store ? { title: `${store.name} | Stockly`, description: `${store.tagline} Browse ${store.name} goods on Stockly.` } : { title: "Store not found | Stockly" };
}

export default async function StorePage({ params }) {
  const { storeSlug } = await params;
  const store = getStore(storeSlug);
  if (!store) notFound();
  return <StoreFrontBrowser store={store}/>;
}
