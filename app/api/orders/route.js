import { FieldValue } from "firebase-admin/firestore";
import { findGood, getGoodVariant, deliveryFee } from "../../../data/catalog";
import { getAdminFirestore } from "../../../lib/firebase-admin";
import { authenticateRequest } from "../../../lib/server-auth";
import { createOpayCashier, opayConfigured } from "../../../lib/opay";

function json(body, status = 200) { return Response.json(body, { status, headers: { "Cache-Control": "no-store" } }); }

export async function POST(request) {
  let user;
  try { user = await authenticateRequest(request); } catch (error) { if (error.message === "FIREBASE_NOT_CONFIGURED") return json({ error: "Firebase Admin credentials are not configured on the server." }, 503); }
  if (!user) return json({ error: "Sign in to place an order." }, 401);
  if (!opayConfigured()) return json({ error: "OPay is not configured yet. Add the merchant credentials and public site URL first." }, 503);
  if (!Number.isFinite(deliveryFee)) return json({ error: "Delivery pricing has not been configured yet." }, 409);
  const db = getAdminFirestore();
  if (!db) return json({ error: "Firebase Admin credentials are not configured on the server." }, 503);

  let body;
  try { body = await request.json(); } catch { return json({ error: "Send a valid order." }, 400); }
  const items = Array.isArray(body.items) ? body.items : [];
  const address = String(body.delivery?.address || "").trim();
  const phone = String(body.delivery?.phone || "").trim();
  const point = body.delivery?.point;
  if (!items.length || items.length > 40) return json({ error: "Your basket is empty or too large." }, 400);
  if (address.length < 8 || address.length > 400 || phone.length < 7 || phone.length > 25) return json({ error: "Enter a complete delivery address and phone number." }, 400);
  if (!point || !Number.isFinite(point.lat) || !Number.isFinite(point.lng) || Math.abs(point.lat) > 90 || Math.abs(point.lng) > 180) return json({ error: "Choose your delivery point on the map before paying." }, 400);

  const orderItems = [];
  for (const item of items) {
    const good = findGood(String(item.id || ""));
    const quantity = Number(item.quantity);
    if (!good || !Number.isInteger(quantity) || quantity < 1 || quantity > 99) return json({ error: "One or more basket items are invalid. Refresh the basket and try again." }, 400);
    const selectedVariant = getGoodVariant(good, item.variantId);
    if (!Number.isFinite(selectedVariant?.price) || selectedVariant.price <= 0) return json({ error: `A checkout price is missing for ${good.name}.` }, 409);
    orderItems.push({ id: good.id, variantId: selectedVariant.id, name: good.name, category: good.category, unit: selectedVariant.label, source: good.source, storeId: good.storeId || null, storeName: good.storeName, quantity, unitPrice: selectedVariant.price });
  }
  const subtotal = orderItems.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
  const total = subtotal + deliveryFee;
  const amountKobo = Math.round(total * 100);
  if (!Number.isSafeInteger(amountKobo) || amountKobo <= 0) return json({ error: "The order total is invalid." }, 409);

  const orderRef = db.collection("orders").doc();
  const order = {
    userId: user.uid,
    customer: { name: String(body.delivery?.name || "").trim().slice(0, 100), email: user.email || "", phone },
    delivery: { address, notes: String(body.delivery?.notes || "").trim().slice(0, 500), point: { lat: point.lat, lng: point.lng } },
    items: orderItems,
    subtotal,
    deliveryFee,
    total,
    amountKobo,
    currency: "NGN",
    paymentProvider: "opay",
    paymentStatus: "pending",
    status: "awaiting_payment",
    assignedRiderId: null,
    riderLocation: null,
    createdAt: FieldValue.serverTimestamp(),
    updatedAt: FieldValue.serverTimestamp(),
  };
  try {
    await orderRef.set(order);
    const payment = await createOpayCashier({ reference: orderRef.id, amountKobo, name: order.customer.name, email: order.customer.email, phone, productName: `Stockly order ${orderRef.id}`, productDescription: `${orderItems.length} item types · NGN ${total.toLocaleString("en-NG")}` });
    await orderRef.update({ paymentOrderNo: payment.orderNo || null, cashierUrl: payment.cashierUrl, updatedAt: FieldValue.serverTimestamp() });
    return json({ orderId: orderRef.id, cashierUrl: payment.cashierUrl }, 201);
  } catch (error) {
    await orderRef.set({ paymentStatus: "setup_failed", status: "payment_setup_failed", paymentError: error.message === "OPAY_NOT_CONFIGURED" ? "OPay not configured" : "OPay payment initialization failed", updatedAt: FieldValue.serverTimestamp() }, { merge: true });
    return json({ error: "We couldn’t open OPay checkout. Your basket is safe; please try again." }, 502);
  }
}
