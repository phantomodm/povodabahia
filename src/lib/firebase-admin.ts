
import 'dotenv/config';
import admin from 'firebase-admin';

if (!admin.apps.length) {
  const serviceAccountJson = process.env.FIREBASE_SERVICE_ACCOUNT;
  
  if (!serviceAccountJson) {
    // This provides a clear error if the environment variable is missing.
    throw new Error('Firebase Admin SDK initialization failed: The FIREBASE_SERVICE_ACCOUNT environment variable is not set. Please ensure it is correctly configured in your .env file.');
  }

  try {
    const serviceAccount = JSON.parse(serviceAccountJson);
    admin.initializeApp({
      credential: admin.credential.cert(serviceAccount),
    });
    console.log("Firebase Admin SDK initialized successfully.");
  } catch (error: any) {
    // This catches errors from malformed JSON and provides a more helpful message.
    console.error("Firebase Admin SDK initialization error. This is likely due to a malformed FIREBASE_SERVICE_ACCOUNT environment variable.", error.message);
    // We re-throw the error to halt execution, preventing subsequent crashes.
    throw new Error(`Firebase Admin SDK initialization failed: ${error.message}`);
  }
}

const db = admin.firestore();
const auth = admin.auth();
const remoteConfig = admin.remoteConfig();

export { db, auth, remoteConfig };
