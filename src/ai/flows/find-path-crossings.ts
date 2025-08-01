
'use server';

import 'dotenv/config';
import admin from 'firebase-admin';
import { getApps } from 'firebase-admin/app';
import { logError } from '@/app/actions/logging';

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
 * @fileOverview An AI flow to find users whose paths have crossed.
 *
 * ARCHITECTURAL NOTE: This flow is designed to be run as a scheduled Cloud Function (cron job).
 * It performs a batch operation over location data, which is not suitable for real-time execution.
 * A Cloud Scheduler trigger could invoke this function periodically (e.g., every 15-30 minutes)
 * to check for recent path crossings and generate notifications.
 *
 * - findPathCrossingsFlow - The main function to trigger the analysis.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const TIME_WINDOW_MINUTES = 30; // Check for crossings in the last 30 minutes.
const GEOHASH_PRECISION = 7;     // Corresponds to ~150x150 meter boxes.

export const findPathCrossingsFlow = ai.defineFlow(
  {
    name: 'findPathCrossingsFlow',
    inputSchema: z.void(),
    outputSchema: z.object({
        checkedHistories: z.number(),
        foundCrossings: z.number(),
    }),
  },
  async () => {
    try {
        console.log('Starting path crossing analysis...');

        // 1. Get all location history entries from the last N minutes
        const timeWindow = new Date(Date.now() - TIME_WINDOW_MINUTES * 60 * 1000);
        const recentHistorySnapshot = await db.collectionGroup('history')
            .where('timestamp', '>=', timeWindow)
            .get();
            
        if (recentHistorySnapshot.empty) {
            console.log('No recent user location history found.');
            return { checkedHistories: 0, foundCrossings: 0 };
        }
        
        const checkedHistories = recentHistorySnapshot.size;
        console.log(`Found ${checkedHistories} recent location entries to process.`);

        // 2. Group locations by geohash
        const geohashGroups: Record<string, { userId: string, timestamp: admin.firestore.Timestamp }[]> = {};

        recentHistorySnapshot.docs.forEach(doc => {
            const historyData = doc.data();
            const userId = doc.ref.parent.parent!.id; //  history collection is subcollection of user doc
            const geohash = historyData.geohash.substring(0, GEOHASH_PRECISION);

            if (!geohashGroups[geohash]) {
                geohashGroups[geohash] = [];
            }
            geohashGroups[geohash].push({ userId, timestamp: historyData.timestamp });
        });

        // 3. Find crossings within each geohash group
        let foundCrossings = 0;
        const notificationPromises: Promise<any>[] = [];

        for (const geohash in geohashGroups) {
            const usersInGeohash = geohashGroups[geohash];
            if (usersInGeohash.length < 2) continue;

            // Compare every user with every other user in the same geohash group
            for (let i = 0; i < usersInGeohash.length; i++) {
                for (let j = i + 1; j < usersInGeohash.length; j++) {
                    const userA = usersInGeohash[i];
                    const userB = usersInGeohash[j];

                    // Ensure it's not a self-crossing
                    if (userA.userId === userB.userId) continue;

                    // Check if the times are within the window (e.g., 5 minutes of each other)
                    const timeDiff = Math.abs(userA.timestamp.toMillis() - userB.timestamp.toMillis());
                    if (timeDiff < 5 * 60 * 1000) {
                        // This is a "crossing" event!
                        console.log(`Path crossing found between ${userA.userId} and ${userB.userId} at geohash ${geohash}`);
                        foundCrossings++;
                        
                        // Create a notification for both users
                        const notificationId = [userA.userId, userB.userId, geohash, Date.now()].sort().join('_');
                        const notificationRef = db.collection('notifications').doc(notificationId);

                        notificationPromises.push(notificationRef.set({
                            type: 'PATH_CROSSING',
                            participants: [userA.userId, userB.userId],
                            geohash: geohash,
                            timestamp: new Date(),
                            read: false,
                            message: `Você cruzou o caminho de um possível match!`,
                        }));
                    }
                }
            }
        }
        
        await Promise.all(notificationPromises);
        console.log(`Finished analysis. Found ${foundCrossings} crossings.`);

        return {
            checkedHistories,
            foundCrossings,
        };
    } catch (error) {
        await logError(error as Error, { flow: 'findPathCrossingsFlow' });
        // Return a failure state or re-throw the error
        return { checkedHistories: 0, foundCrossings: -1 };
    }
  }
);
