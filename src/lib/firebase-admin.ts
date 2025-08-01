
import admin from 'firebase-admin';

if (!admin.apps.length) {
  try {
    const serviceAccount = process.env.FIREBASE_SERVICE_ACCOUNT;
    if (serviceAccount) {
      admin.initializeApp({
        credential: admin.credential.cert(JSON.parse(serviceAccount)),
      });
    } else {
      // This will use the default credentials if running in a Google Cloud environment
      admin.initializeApp();
    }
  } catch (error) {
    console.error("Firebase Admin initialization error:", error);
    // We might want to throw here so the app doesn't start in a broken state
  }
}


const db = admin.firestore();
const auth = admin.auth();

export { db, auth };
