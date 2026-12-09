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
  const whatsappNumber = String(body.whatsappNumber || "").trim();
  if (name.length < 2 || name.length > 100) return json({ error: "Enter your name." }, 400);
  if (whatsappNumber.length < 7 || whatsappNumber.length > 25 || !/^\+?[0-9\s()-]+$/.test(whatsappNumber)) return json({ error: "Enter a valid WhatsApp number with country code if needed." }, 400);
  const db = getAdminFirestore();
  if (!db) return json({ error: "Firebase is not configured yet." }, 503);
  await db.collection("users").doc(user.uid).set({ name, whatsappNumber, email: user.email || "", updatedAt: FieldValue.serverTimestamp() }, { merge: true });
  return json({ success: true });
}
