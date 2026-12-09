import { cert, getApps, initializeApp } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";

const [uid] = process.argv.slice(2);
const projectId = process.env.FIREBASE_PROJECT_ID;
const clientEmail = process.env.FIREBASE_CLIENT_EMAIL;
const privateKey = process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, "\n");

if (!uid || !projectId || !clientEmail || !privateKey) {
  console.error("Usage: npm run rider:enable -- FIREBASE_USER_UID (with Admin credentials in .env.local)");
  process.exit(1);
}

if (!getApps().length) initializeApp({ credential: cert({ projectId, clientEmail, privateKey }), projectId });
const auth = getAuth();
const rider = await auth.getUser(uid);
await auth.setCustomUserClaims(uid, { ...rider.customClaims, role: "rider" });
console.log(`Enabled rider access for ${rider.email || uid}. Ask them to sign out and sign in again.`);
