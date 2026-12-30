import { FieldValue } from "firebase-admin/firestore";
import { getAdminAuth, getAdminFirestore } from "../../../lib/firebase-admin";
import { adminRoles, getAccountRole } from "../../../lib/admin";

const json = (body, status = 200) => Response.json(body, { status, headers: { "Cache-Control": "no-store" } });

export async function GET(request) {
  try {
    const { authenticateRequest } = await import("../../../lib/server-auth");
    const user = await authenticateRequest(request);
    if (!user) return json({ error: "Sign in required." }, 401);
    const role = await getAccountRole(user);
    if (!role) return json({ role: null, orders: [], users: [] });
    if (!["superadmin", "admin", "staff"].includes(role)) return json({ error: "This account cannot view the admin dashboard." }, 403);
    const access = { user, role };
    const db = getAdminFirestore();
    if (!db) return json({ error: "Firebase Admin is not configured." }, 503);
  const monthStart = new Date(); monthStart.setHours(0, 0, 0, 0); monthStart.setDate(1);
  const ordersRef = db.collection("orders");
  const history = new URL(request.url).searchParams.get("history") === "all";
  const allOrderSnapshot = await ordersRef.orderBy("createdAt", "desc").limit(10000).get();
  const orderData = allOrderSnapshot.docs.map((item) => item.data());
  const fallbackCount = (predicate) => orderData.filter(predicate).length;
  const [orders, profiles, authUsers, allOrders, monthOrders, pendingOrders, deliveredOrders] = await Promise.all([
    ordersRef.orderBy("createdAt", "desc").limit(history ? 1000 : 100).get(),
    db.collection("users").limit(1000).get(),
    getAdminAuth().listUsers(1000),
    Promise.resolve(orderData.length),
    Promise.resolve(fallbackCount((order) => order.createdAt?.toDate?.() >= monthStart)),
    Promise.resolve(fallbackCount((order) => ["confirmed", "preparing", "rider_assigned", "going_to_pickup", "picked_up", "delivering"].includes(order.status))),
    Promise.resolve(fallbackCount((order) => order.status === "delivered")),
  ]);
  const profileMap = new Map(profiles.docs.map((item) => [item.id, item.data()]));
  const users = authUsers.users.map((account) => ({ id: account.uid, email: account.email || "", name: account.displayName || profileMap.get(account.uid)?.name || "", role: profileMap.get(account.uid)?.role || account.customClaims?.role || "customer", address: profileMap.get(account.uid)?.address || "", whatsappNumber: profileMap.get(account.uid)?.whatsappNumber || "", disabled: account.disabled, emailVerified: account.emailVerified, createdAt: account.metadata.creationTime || null, lastSignInAt: account.metadata.lastSignInTime || null }));
  return json({ role: access.role, orders: orders.docs.map((item) => ({ id: item.id, ...item.data() })), users, stats: { allTime: allOrders, thisMonth: monthOrders, pending: pendingOrders, delivered: deliveredOrders, active: allOrders - deliveredOrders } });
  } catch (error) {
    console.error("ADMIN_GET_FAILED", error);
    return json({ error: "Admin data could not be loaded. Check the Firebase Admin environment variables and Firestore access." }, 503);
  }
}

export async function POST(request) {
  const { authenticateRequest } = await import("../../../lib/server-auth");
  const user = await authenticateRequest(request);
  if (!user) return json({ error: "Sign in required." }, 401);
  const db = getAdminFirestore();
  if (!db) return json({ error: "Firebase Admin is not configured." }, 503);
  const access = { user, role: await getAccountRole(user) };
  let body;
  try { body = await request.json(); } catch { return json({ error: "Invalid request." }, 400); }
  const action = String(body.action || "");
  if (action === "bootstrap") {
    const existing = await db.collection("users").where("role", "==", "superadmin").limit(1).get();
    if (!existing.empty) return json({ error: "A super admin already exists." }, 409);
    await db.collection("users").doc(access.user.uid).set({ email: access.user.email || "", role: "superadmin", name: body.name || access.user.name || "Super admin", updatedAt: FieldValue.serverTimestamp() }, { merge: true });
    await getAdminAuth().setCustomUserClaims(access.user.uid, { role: "superadmin" });
    return json({ success: true, role: "superadmin" });
  }
  if (!access.role || !["superadmin", "admin", "staff", "rider"].includes(access.role)) return json({ error: "This account is not authorized for this action." }, 403);
  if (["disable-user", "reset-password"].includes(action) && !["superadmin", "admin"].includes(access.role)) return json({ error: "Only admins can manage user access." }, 403);
  if (action === "disable-user") {
    const uid = String(body.uid || "");
    if (!uid || uid === access.user.uid) return json({ error: "You cannot disable your own account." }, 400);
    const disabled = Boolean(body.disabled);
    await getAdminAuth().updateUser(uid, { disabled });
    await db.collection("users").doc(uid).set({ disabled, updatedAt: FieldValue.serverTimestamp() }, { merge: true });
    return json({ success: true, disabled });
  }
  if (action === "reset-password") {
    const uid = String(body.uid || "");
    const password = String(body.password || "");
    if (!uid || password.length < 8) return json({ error: "Use a password with at least 8 characters." }, 400);
    await getAdminAuth().updateUser(uid, { password });
    await db.collection("users").doc(uid).set({ passwordResetAt: FieldValue.serverTimestamp(), updatedAt: FieldValue.serverTimestamp() }, { merge: true });
    return json({ success: true });
  }
  if (action === "create-user") {
    if (access.role !== "superadmin") return json({ error: "Only the super admin can create admin users." }, 403);
    const email = String(body.email || "").trim().toLowerCase();
    const password = String(body.password || "");
    const role = String(body.role || "staff");
    if (!email || password.length < 8 || !adminRoles.includes(role) || role === "superadmin") return json({ error: "Provide an email, an 8-character password, and a non-super-admin role." }, 400);
    const created = await getAdminAuth().createUser({ email, password, displayName: String(body.name || "").trim().slice(0, 100) });
    await getAdminAuth().setCustomUserClaims(created.uid, { role });
    await db.collection("users").doc(created.uid).set({ email, name: String(body.name || "").trim(), role, createdBy: access.user.uid, updatedAt: FieldValue.serverTimestamp() });
    return json({ success: true, uid: created.uid }, 201);
  }
  if (action === "set-role") {
    if (access.role !== "superadmin") return json({ error: "Only the super admin can change roles." }, 403);
    const role = String(body.role || "");
    if (!body.uid || !["customer", ...adminRoles].includes(role) || (role === "superadmin" && body.uid !== access.user.uid)) return json({ error: "Invalid role change." }, 400);
    await getAdminAuth().setCustomUserClaims(body.uid, { role });
    await db.collection("users").doc(body.uid).set({ role, updatedAt: FieldValue.serverTimestamp() }, { merge: true });
    return json({ success: true });
  }
  if (action === "assign-rider") {
    const orderRef = db.collection("orders").doc(String(body.orderId || ""));
    const riderId = String(body.riderId || access.user.uid);
    const rider = await db.collection("users").doc(riderId).get();
    if (!rider.exists || !["superadmin", "admin", "staff", "rider"].includes(rider.data().role)) return json({ error: "Choose a valid admin or rider account." }, 400);
    await orderRef.update({ assignedRiderId: riderId, assignedRiderName: rider.data().name || rider.data().email || "Delivery rider", status: "rider_assigned", updatedAt: FieldValue.serverTimestamp() });
    return json({ success: true });
  }
  if (action === "status") {
    const allowed = ["confirmed", "preparing", "rider_assigned", "going_to_pickup", "picked_up", "delivering", "delivered"];
    const status = String(body.status || "");
    if (!allowed.includes(status)) return json({ error: "Invalid order status." }, 400);
    if (status === "delivered") return json({ error: "Delivered orders must be confirmed with the customer PIN." }, 400);
    await db.collection("orders").doc(String(body.orderId || "")).update({ status, updatedAt: FieldValue.serverTimestamp() });
    return json({ success: true });
  }
  if (action === "deliver") {
    const orderRef = db.collection("orders").doc(String(body.orderId || ""));
    const snapshot = await orderRef.get();
    const order = snapshot.data();
    if (!order || order.assignedRiderId !== access.user.uid) return json({ error: "This order is not assigned to you." }, 403);
    if (!/^\d{4}$/.test(String(order.deliveryPin || ""))) return json({ error: "This order does not have a valid delivery PIN." }, 409);
    if (String(body.pin || "") !== String(order.deliveryPin || "")) return json({ error: "That delivery PIN is incorrect." }, 400);
    await orderRef.update({ status: "delivered", deliveredAt: FieldValue.serverTimestamp(), updatedAt: FieldValue.serverTimestamp() });
    return json({ success: true });
  }
  return json({ error: "Unknown admin action." }, 400);
}
