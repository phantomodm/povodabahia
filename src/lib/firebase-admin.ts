

import 'dotenv/config';
import admin from 'firebase-admin';
import serviceAccount from './fb.json'; // Import the service account key from the JSON file

if (!admin.apps.length) {
  try {
    // Cast the imported JSON to the required credential type
    const credential = admin.credential.cert(serviceAccount as admin.ServiceAccount);
    admin.initializeApp({
      credential,
      storageBucket: `${process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID}.appspot.com`,
    });
    console.log("Firebase Admin SDK initialized successfully from JSON file.");
  } catch (error: any) {
    console.error("Firebase Admin SDK initialization failed:", error.message);
    throw new Error(`Firebase Admin SDK initialization failed: ${error.message}`);
  }
}

const db = admin.firestore();
const auth = admin.auth();
const remoteConfig = admin.remoteConfig();

export { db, auth, remoteConfig };
