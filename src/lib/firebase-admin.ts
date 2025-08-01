
import admin from 'firebase-admin';
import { getApps } from 'firebase-admin/app';

if (!getApps().length) {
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
    }
}

const db = admin.firestore();
const auth = admin.auth();

export { db, auth };
