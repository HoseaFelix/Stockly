import { FieldValue } from "firebase-admin/firestore";
import { getAdminFirestore } from "../../../lib/firebase-admin";
import { authenticateRequest } from "../../../lib/server-auth";

function json(body, status = 200) { return Response.json(body, { status, headers: { "Cache-Control": "no-store" } }); }

export async function POST(request) {
  let user;
  try { user = await authenticateRequest(request); } catch { return json({ error: "Firebase is not configured yet." }, 503); }
  if (!user) return json({ error: "Sign in to save your details." }, 401);
  let body;
  try { body = await request.json(); } catch { return json({ error: "Send valid account details." }, 400); }
  const name = String(body.name || "").trim();
  const address = String(body.address || "").trim();
  const whatsappNumber = String(body.whatsappNumber || "")
    .normalize("NFKC")
    .replace(/[\s().\u2010-\u2015\u2212]/g, "");
  if (name.length < 2 || name.length > 100) return json({ error: "Enter your name." }, 400);
  if (address.length < 8 || address.length > 300) return json({ error: "Enter a delivery address between 8 and 300 characters." }, 400);
  if (!/^\+?\d{7,15}$/.test(whatsappNumber)) return json({ error: "Enter a WhatsApp number with 7–15 digits, for example +234 803 123 4567." }, 400);
  const db = getAdminFirestore();
  if (!db) return json({ error: "Firebase is not configured yet." }, 503);
  await db.collection("users").doc(user.uid).set({ name, whatsappNumber, address, email: user.email || "", updatedAt: FieldValue.serverTimestamp() }, { merge: true });
  return json({ success: true });
}

export async function GET(request) {
  let user;
  try { user = await authenticateRequest(request); } catch { return Response.json({ error: "Firebase is not configured yet." }, { status: 503 }); }
  if (!user) return Response.json({ error: "Sign in to view your profile." }, { status: 401 });
  const db = getAdminFirestore();
  if (!db) return Response.json({ error: "Firebase is not configured yet." }, { status: 503 });
  const snapshot = await db.collection("users").doc(user.uid).get();
  return Response.json(snapshot.exists ? snapshot.data() : { email: user.email || "" }, { headers: { "Cache-Control": "no-store" } });
}
