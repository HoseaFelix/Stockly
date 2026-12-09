import { Suspense } from "react";
import OrderTracker from "../../../components/OrderTracker";

async function OrderTracking({ params }) {
  const { orderId } = await params;
  return <OrderTracker orderId={orderId}/>;
}

export default function OrderPage({ params }) {
  return <Suspense fallback={<main className="tracking-page"><p className="tracking-loading">Loading order…</p></main>}><OrderTracking params={params}/></Suspense>;
}
