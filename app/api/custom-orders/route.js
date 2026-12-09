import { FieldValue } from "firebase-admin/firestore";
import { getAdminFirestore } from "../../../lib/firebase-admin";
import { authenticateRequest } from "../../../lib/server-auth";

function json(body, status = 200) { return Response.json(body, { status, headers: { "Cache-Control": "no-store" } }); }

export async function POST(request) {
  let user;
  try { user = await authenticateRequest(request); } catch { return json({ error: "Firebase is not configured yet." }, 503); }
  if (!user) return json({ error: "Sign in to submit a custom order." }, 401);
  let body;
  try { body = await request.json(); } catch { return json({ error: "Send a valid custom order request." }, 400); }
  const itemList = String(body.itemList || "").trim();
  const area = String(body.area || "").trim();
  const notes = String(body.notes || "").trim();
  if (itemList.length < 5 || itemList.length > 5000) return json({ error: "Add a shopping list between 5 and 5,000 characters." }, 400);
  if (area.length < 2 || area.length > 150) return json({ error: "Add your delivery area or neighbourhood." }, 400);
  if (notes.length > 1000) return json({ error: "Keep extra notes under 1,000 characters." }, 400);
  const db = getAdminFirestore();
  if (!db) return json({ error: "Firebase is not configured yet." }, 503);
  const profile = await db.collection("users").doc(user.uid).get();
  if (!profile.exists || !profile.data().whatsappNumber) return json({ error: "Add a WhatsApp number in your account details before sending a custom order." }, 409);
  const requestRef = db.collection("customOrders").doc();
  await requestRef.set({
    userId: user.uid,
    customer: { name: profile.data().name || user.name || "", email: user.email || "", whatsappNumber: profile.data().whatsappNumber },
    itemList,
    area,
    notes,
    status: "received",
    quoteStatus: "needs_review",
    createdAt: FieldValue.serverTimestamp(),
    updatedAt: FieldValue.serverTimestamp(),
  });
  return json({ success: true, requestId: requestRef.id }, 201);
}
