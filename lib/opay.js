import { createHmac, timingSafeEqual } from "node:crypto";

const isLive = () => process.env.OPAY_ENV === "live";
const apiRoot = () => isLive() ? "https://liveapi.opaycheckout.com" : "https://testapi.opaycheckout.com";

export function opayConfigured() {
  const values = [process.env.OPAY_MERCHANT_ID, process.env.OPAY_PUBLIC_KEY, process.env.OPAY_SECRET_KEY, process.env.APP_BASE_URL];
  return values.every((value) => value && !value.includes("YOUR_") && !value.includes("your-stockly-domain"));
}

export async function createOpayCashier({ reference, amountKobo, name, email, phone, productName, productDescription }) {
  if (!opayConfigured()) throw new Error("OPAY_NOT_CONFIGURED");
  const baseUrl = process.env.APP_BASE_URL.replace(/\/$/, "");
  const body = {
    country: "NG",
    reference,
    amount: { total: amountKobo, currency: "NGN" },
    returnUrl: `${baseUrl}/orders/return?order=${encodeURIComponent(reference)}`,
    callbackUrl: `${baseUrl}/api/payments/opay/callback`,
    cancelUrl: `${baseUrl}/orders/return?order=${encodeURIComponent(reference)}&cancelled=1`,
    customerVisitSource: "BROWSER",
    expireAt: 30,
    userInfo: { userId: reference, userName: name || "Stockly customer", userEmail: email || "", userMobile: phone || "" },
    product: { name: productName, description: productDescription },
  };
  const response = await fetch(`${apiRoot()}/api/v1/international/cashier/create`, {
    method: "POST", headers: { "Content-Type": "application/json", Authorization: `Bearer ${process.env.OPAY_PUBLIC_KEY}`, MerchantId: process.env.OPAY_MERCHANT_ID }, body: JSON.stringify(body), cache: "no-store",
  });
  const result = await response.json();
  const cashierUrl = result.data?.cashierUrl;
  let trustedCashier = false;
  try { const parsed = new URL(cashierUrl); trustedCashier = parsed.protocol === "https:" && parsed.hostname.endsWith("opaycheckout.com"); } catch { trustedCashier = false; }
  if (!response.ok || result.code !== "00000" || !trustedCashier) throw new Error(result.message || "OPAY_CREATE_FAILED");
  return result.data;
}

export async function queryOpayStatus(reference) {
  if (!opayConfigured()) throw new Error("OPAY_NOT_CONFIGURED");
  const body = { country: "NG", reference };
  const serialized = JSON.stringify(body);
  const signature = createHmac("sha512", process.env.OPAY_SECRET_KEY).update(serialized).digest("hex");
  const response = await fetch(`${apiRoot()}/api/v1/international/cashier/status`, {
    method: "POST", headers: { "Content-Type": "application/json", Authorization: `Bearer ${signature}`, MerchantId: process.env.OPAY_MERCHANT_ID }, body: serialized, cache: "no-store",
  });
  const result = await response.json();
  if (!response.ok || result.code !== "00000" || !result.data) throw new Error(result.message || "OPAY_STATUS_FAILED");
  return result.data;
}

export function verifyOpayCallback(callback) {
  const secret = process.env.OPAY_SECRET_KEY;
  const payload = callback?.payload;
  if (!secret || !payload || !callback.sha512) return false;
  const signedText = `{Amount:"${payload.amount}",Currency:"${payload.currency}",Reference:"${payload.reference}",Refunded:${payload.refunded ? "t" : "f"},Status:"${payload.status}",Timestamp:"${payload.timestamp}",Token:"${payload.token || ""}",TransactionID:"${payload.transactionId}"}`;
  const expected = createHmac("sha3-512", secret).update(signedText).digest("hex");
  const received = String(callback.sha512).toLowerCase();
  if (!/^[a-f0-9]{128}$/.test(received)) return false;
  return timingSafeEqual(Buffer.from(expected, "hex"), Buffer.from(received, "hex"));
}
