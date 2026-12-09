import { getAdminAuth } from "./firebase-admin";

export async function authenticateRequest(request) {
  const token = request.headers.get("authorization")?.match(/^Bearer (.+)$/i)?.[1];
  if (!token) return null;
  const auth = getAdminAuth();
  if (!auth) throw new Error("FIREBASE_NOT_CONFIGURED");
  try { return await auth.verifyIdToken(token); } catch { return null; }
}
