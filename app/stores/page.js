import StoresBrowser from "../../components/StoresBrowser";

export const metadata = {
  title: "Stores | Stockly",
  description: "Choose a local store, then browse its separate Stockly storefront.",
};

export default function StoresPage() {
  return <StoresBrowser/>;
}
