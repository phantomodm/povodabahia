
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


type TrackableAction = "VIEW_PRODUCT";

interface TrackingPayload {
  [key: string]: any;
}

/**
 * Tracks a user activity and logs it to Firestore.
 * @param userId The ID of the user performing the action.
 * @param actionType The type of action being performed.
 * @param payload An object containing data relevant to the action.
 */
export async function trackUserActivity(
  userId: string,
  actionType: TrackableAction,
  payload: TrackingPayload
) {
  if (!userId || !actionType) {
    // Don't log anonymous or incomplete events
    return;
  }

  try {
    await db.collection("user_activity").add({
      userId,
      actionType,
      payload,
      timestamp: new Date(),
    });
  } catch (error) {
    // In a production app, you might want more robust error handling/logging
    // For now, we'll log to the console and fail silently to not disrupt the user experience.
    console.error("Error tracking user activity:", error);
  }
}
