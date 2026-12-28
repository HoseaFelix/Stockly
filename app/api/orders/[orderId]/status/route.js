import { FieldValue } from "firebase-admin/firestore";
import { getAdminFirestore } from "../../../../../lib/firebase-admin";
import { authenticateRequest } from "../../../../../lib/server-auth";
import { queryOpayStatus } from "../../../../../lib/opay";

function json(body, status = 200) { return Response.json(body, { status, headers: { "Cache-Control": "no-store" } }); }

export async function GET(request, { params }) {
  let user;
  try { user = await authenticateRequest(request); } catch { return json({ error: "Order service is not configured." }, 503); }
  if (!user) return json({ error: "Sign in to view this order." }, 401);
  const { orderId } = await params;
  const db = getAdminFirestore();
  if (!db) return json({ error: "Order service is not configured." }, 503);
  const ref = db.collection("orders").doc(orderId);
  const snapshot = await ref.get();
  if (!snapshot.exists || snapshot.data().userId !== user.uid) return json({ error: "Order not found." }, 404);
  let order = snapshot.data();
  if (order.paymentStatus === "pending" && order.paymentProvider !== "test_mode") {
    try {
      const payment = await queryOpayStatus(orderId);
      if (payment.status === "SUCCESS" && payment.amount?.currency === "NGN" && Number(payment.amount.total) === order.amountKobo) {
        await ref.update({ paymentStatus: "paid", status: "confirmed", opayTransactionId: payment.orderNo || null, paidAt: FieldValue.serverTimestamp(), updatedAt: FieldValue.serverTimestamp() });
        order = { ...order, paymentStatus: "paid", status: "confirmed" };
      } else if (["FAIL", "CLOSE"].includes(payment.status)) {
        await ref.update({ paymentStatus: "failed", status: "payment_failed", updatedAt: FieldValue.serverTimestamp() });
        order = { ...order, paymentStatus: "failed", status: "payment_failed" };
      }
    } catch { /* A later refresh or OPay callback can reconcile a pending payment. */ }
  }
  return json({ orderId, paymentStatus: order.paymentStatus, status: order.status });
}
