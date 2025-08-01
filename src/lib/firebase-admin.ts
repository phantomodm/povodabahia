
import admin from 'firebase-admin';
import { getApps } from 'firebase-admin/app';

let app: admin.app.App;

if (!getApps().length) {
    try {
        const serviceAccount = process.env.FIREBASE_SERVICE_ACCOUNT;
        if (serviceAccount) {
            app = admin.initializeApp({
                credential: admin.credential.cert(JSON.parse(serviceAccount)),
            });
        } else {
            // This will use the default credentials if running in a Google Cloud environment
            app = admin.initializeApp();
        }
    } catch (error) {
        console.error("Firebase Admin initialization error:", error);
        // We might want to throw here so the app doesn't start in a broken state
    }
} else {
    app = admin.app();
}


const db = admin.firestore();
const auth = admin.auth();

export { db, auth };
