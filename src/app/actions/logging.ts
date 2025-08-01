
"use server";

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
    admin.initializeApp();
  }
}
const db = admin.firestore();

/**
 * Logs an error to the 'app_errors' collection in Firestore.
 * @param error The Error object to be logged.
 * @param context An optional object for additional context.
 */
export async function logError(error: Error, context?: Record<string, any>) {
  try {
    await db.collection('app_errors').add({
      timestamp: new Date(),
      message: error.message,
      stack: error.stack,
      context: context || {},
    });
  } catch (loggingError) {
    // If logging to Firestore fails, log to the console as a last resort.
    console.error("Failed to log error to Firestore:", loggingError);
    console.error("Original error:", error);
  }
}

/**
 * Fetches all error logs from the 'app_errors' collection.
 * This is intended for admin use.
 * @returns A list of error log documents.
 */
export async function getErrors() {
  try {
    const snapshot = await db.collection('app_errors').orderBy('timestamp', 'desc').limit(100).get();
    if (snapshot.empty) {
      return [];
    }
    return snapshot.docs.map(doc => {
        const data = doc.data();
        return {
            id: doc.id,
            ...data,
            timestamp: data.timestamp.toDate().toISOString(),
        }
    });
  } catch (error) {
    console.error("Error getting error logs: ", error);
    // Return an empty array or re-throw, depending on how the admin page should behave on error.
    return [];
  }
}
