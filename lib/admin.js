import { getAdminFirestore } from "./firebase-admin";

export const adminRoles = ["superadmin", "admin", "staff", "rider"];
export const canManage = (role) => ["superadmin", "admin"].includes(role);

export async function getAccountRole(user) {
  if (!user) return null;
  const db = getAdminFirestore();
  if (!db) return user.role || null;
  const snapshot = await db.collection("users").doc(user.uid).get();
  return snapshot.exists ? snapshot.data().role || user.role || null : user.role || null;
}

export async function requireAdmin(request, roles = ["superadmin", "admin", "staff", "rider"]) {
  const { authenticateRequest } = await import("./server-auth");
  const user = await authenticateRequest(request);
  if (!user) return { error: Response.json({ error: "Sign in required." }, { status: 401 }) };
  const role = await getAccountRole(user);
  if (!roles.includes(role)) return { error: Response.json({ error: "This account is not authorized for this action." }, { status: 403 }) };
  return { user, role };
}
