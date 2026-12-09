"use client";

import { Suspense, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { LoaderCircle } from "lucide-react";
import { useAuth } from "./AuthProvider";

function ReturnHandler() {
  const search = useSearchParams();
  const router = useRouter();
  const { user, loading } = useAuth();
  const orderId = search.get("order");
  useEffect(() => {
    if (!user || !orderId) return;
    let active = true;
    const confirm = async () => {
      try {
        const response = await fetch(`/api/orders/${orderId}/status`, { headers: { Authorization: `Bearer ${await user.getIdToken()}` }, cache: "no-store" });
        if (response.ok && active) router.replace(`/orders/${orderId}`);
      } catch { /* Keep the user on this page so they can retry. */ }
    };
    confirm();
    return () => { active = false; };
  }, [user, orderId, router]);
  return <div className="payment-return-card"><LoaderCircle className="spin" size={26}/><h1>Checking your payment…</h1><p>{loading ? "Checking your Stockly account." : "We’re confirming the payment directly with OPay."}</p><small>This can take a few moments. Please keep this page open.</small></div>;
}

export default function PaymentReturn() {
  return <Suspense fallback={<div className="payment-return-card">Loading…</div>}><ReturnHandler/></Suspense>;
}
