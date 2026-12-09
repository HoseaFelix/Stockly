import { FieldValue } from "firebase-admin/firestore";
import { getAdminFirestore } from "../../../../../lib/firebase-admin";
import { queryOpayStatus, verifyOpayCallback } from "../../../../../lib/opay";

export async function POST(request) {
  let callback;
  try { callback = await request.json(); } catch { return Response.json({ error: "Invalid callback" }, { status: 400 }); }
  if (!verifyOpayCallback(callback) || callback.type !== "transaction-status") return Response.json({ error: "Invalid callback signature" }, { status: 401 });
  const db = getAdminFirestore();
  if (!db) return Response.json({ error: "Payments are unavailable" }, { status: 503 });
  const reference = String(callback.payload.reference || "");
  const orderRef = db.collection("orders").doc(reference);
  const snapshot = await orderRef.get();
  if (!snapshot.exists) return Response.json({ error: "Order not found" }, { status: 404 });
  const order = snapshot.data();
  if (order.paymentStatus !== "pending") return Response.json({ received: true }, { status: 200 });
  try {
    const verified = await queryOpayStatus(reference);
    const paid = verified.status === "SUCCESS" && verified.amount?.currency === "NGN" && Number(verified.amount.total) === order.amountKobo;
    if (paid) await orderRef.update({ paymentStatus: "paid", status: "confirmed", opayTransactionId: callback.payload.transactionId || verified.orderNo || null, paidAt: FieldValue.serverTimestamp(), updatedAt: FieldValue.serverTimestamp() });
    else if (["FAIL", "CLOSE"].includes(verified.status)) await orderRef.update({ paymentStatus: "failed", status: "payment_failed", updatedAt: FieldValue.serverTimestamp() });
    return Response.json({ received: true }, { status: 200 });
  } catch {
    return Response.json({ error: "Payment verification is temporarily unavailable" }, { status: 503 });
  }
}
