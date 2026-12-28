import { FieldValue } from "firebase-admin/firestore";
import { getAdminFirestore } from "../../../../lib/firebase-admin";
import { authenticateRequest } from "../../../../lib/server-auth";

export async function POST(request) {
  let user;
  try { user = await authenticateRequest(request); } catch { return Response.json({ error: "Firebase Admin is not configured." }, { status: 503 }); }
  if (!user) return Response.json({ error: "Sign in first." }, { status: 401 });
  if (!['rider', 'staff', 'admin', 'superadmin'].includes(user.role)) return Response.json({ error: "A rider or admin account is required." }, { status: 403 });
  let body;
  try { body = await request.json(); } catch { return Response.json({ error: "Invalid location update." }, { status: 400 }); }
  const { orderId, point } = body;
  if (typeof orderId !== "string" || !Number.isFinite(point?.lat) || !Number.isFinite(point?.lng) || Math.abs(point.lat) > 90 || Math.abs(point.lng) > 180) return Response.json({ error: "Invalid order or location." }, { status: 400 });
  const db = getAdminFirestore();
  if (!db) return Response.json({ error: "Firebase Admin is not configured." }, { status: 503 });
  const ref = db.collection("orders").doc(orderId);
  const order = await ref.get();
  if (!order.exists || order.data().assignedRiderId !== user.uid) return Response.json({ error: "This order is not assigned to your rider account." }, { status: 403 });
  await ref.update({ riderLocation: { lat: point.lat, lng: point.lng, updatedAt: FieldValue.serverTimestamp() }, status: "picked_up", updatedAt: FieldValue.serverTimestamp() });
  return Response.json({ success: true }, { headers: { "Cache-Control": "no-store" } });
}

export async function GET(request) {
  let user;
  try { user = await authenticateRequest(request); } catch { return Response.json({ error: "Firebase Admin is not configured." }, { status: 503 }); }
  if (!user) return Response.json({ error: "Sign in first." }, { status: 401 });
  if (!['rider', 'staff', 'admin', 'superadmin'].includes(user.role)) return Response.json({ error: "A rider or admin account is required." }, { status: 403 });
  const orderId = new URL(request.url).searchParams.get("orderId");
  const db = getAdminFirestore();
  const snapshot = orderId ? await db.collection("orders").doc(orderId).get() : null;
  if (!snapshot?.exists || snapshot.data().assignedRiderId !== user.uid) return Response.json({ error: "This order is not assigned to you." }, { status: 404 });
  const order = snapshot.data();
  return Response.json({ id: snapshot.id, delivery: order.delivery, status: order.status, riderLocation: order.riderLocation || null }, { headers: { "Cache-Control": "no-store" } });
}
