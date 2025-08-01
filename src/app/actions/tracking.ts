
"use server";

import 'dotenv/config';
import admin from 'firebase-admin';
import { getApps } from 'firebase-admin/app';
import Geohash from 'latlon-geohash';
import { logError } from './logging';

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
    // We log the error but fail silently to not disrupt the user experience.
    await logError(error as Error, {
        flow: 'trackUserActivity',
        userId,
        actionType,
    });
  }
}


/**
 * Logs a user's geographical location to their history.
 * @param userId The ID of the user.
 * @param latitude The user's latitude.
 * @param longitude The user's longitude.
 */
export async function logUserLocation(userId: string, latitude: number, longitude: number) {
    if (!userId || latitude === undefined || longitude === undefined) {
        return;
    }

    try {
        const geohash = Geohash.encode(latitude, longitude, 7); // Precision of ~150 meters
        const locationRef = db.collection('user_location_history').doc(userId);

        await locationRef.collection('history').add({
            geohash,
            latitude,
            longitude,
            timestamp: new Date(),
        });
        
        // Also update the latest known location on the user's main doc for quick access
        await locationRef.set({
            latestGeohash: geohash,
            lastSeen: new Date(),
        }, { merge: true });

    } catch (error) {
        await logError(error as Error, {
            flow: 'logUserLocation',
            userId,
        });
    }
}
