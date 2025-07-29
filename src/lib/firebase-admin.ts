import 'dotenv/config';
import admin from 'firebase-admin';
import { getApps } from 'firebase-admin/app';

if (!getApps().length) {
  const serviceAccount = process.env.FIREBASE_SERVICE_ACCOUNT;
  if (serviceAccount) {
    admin.initializeApp({
      credential: admin.credential.cert(JSON.parse(serviceAccount)),
    });
  } else {
    // Initialize without explicit credentials, relies on Google Application Default Credentials
    // This is useful for environments like Google Cloud Run
    admin.initializeApp();
  }
}

const db = admin.firestore();
const auth = admin.auth();

export { db, auth };
