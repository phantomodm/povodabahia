
'use server';

import { db } from '@/lib/firebase-admin';
import { logError } from '@/app/actions/logging';
import { remoteConfig } from '@/lib/firebase-admin';

/**
 * @fileOverview A backend flow to process user activity and infer their interests.
 *
 * ARCHITECTURAL NOTE: This flow is an ideal candidate for a scheduled Cloud Function (cron job).
 * It performs a batch operation over the `user_activity` collection, which can be
 * resource-intensive and is not something that needs to be run in real-time.
 * A Cloud Scheduler trigger could invoke this function nightly or weekly to keep
 * user interest profiles updated without impacting application performance.
 *
 * - inferUserInterests - A flow that analyzes product view events to determine user interests.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const MIN_VIEWS_FOR_INTEREST = 2; // User must view at least this many items in a category to be marked with the interest.

export const inferUserInterestsFlow = ai.defineFlow(
  {
    name: 'inferUserInterestsFlow',
    inputSchema: z.void(),
    outputSchema: z.object({
      processedUserCount: z.number(),
      totalActivityCount: z.number(),
      updatedUsers: z.array(z.string()),
    }),
  },
  async () => {
    try {
        const template = await remoteConfig.getTemplate();
        const inferenceEnabled = template.parameters.ml_interest_inference_enabled?.defaultValue?.value === 'true';

        if (!inferenceEnabled) {
            console.log('User interest inference is disabled via Remote Config. Skipping flow.');
            return { processedUserCount: 0, totalActivityCount: 0, updatedUsers: [] };
        }

        console.log('Starting user interest inference...');

        // 1. Fetch all product view activities
        const activitySnapshot = await db
          .collection('user_activity')
          .where('actionType', '==', 'VIEW_PRODUCT')
          .get();

        if (activitySnapshot.empty) {
          console.log('No user activity found.');
          return { processedUserCount: 0, totalActivityCount: 0, updatedUsers: [] };
        }

        const totalActivityCount = activitySnapshot.size;
        console.log(`Found ${totalActivityCount} VIEW_PRODUCT activities.`);

        // 2. Process activities and aggregate by user
        const userCategoryViews: Record<string, Record<string, number>> = {};

        activitySnapshot.docs.forEach((doc) => {
          const activity = doc.data();
          const userId = activity.userId;
          const category = activity.payload?.productCategory;

          if (userId && category) {
            if (!userCategoryViews[userId]) {
              userCategoryViews[userId] = {};
            }
            if (!userCategoryViews[userId][category]) {
              userCategoryViews[userId][category] = 0;
            }
            userCategoryViews[userId][category]++;
          }
        });

        // 3. Determine interests and update user profiles
        const updatedUsers: string[] = [];
        const userIds = Object.keys(userCategoryViews);

        for (const userId of userIds) {
          const categoryCounts = userCategoryViews[userId];
          const interests: string[] = [];

          for (const category in categoryCounts) {
            if (categoryCounts[category] >= MIN_VIEWS_FOR_INTEREST) {
              interests.push(category);
            }
          }

          if (interests.length > 0) {
            try {
              const userRef = db.collection('users').doc(userId);
              await userRef.set({ interests: interests }, { merge: true });
              updatedUsers.push(userId);
              console.log(`Updated interests for user ${userId}:`, interests);
            } catch (error) {
              await logError(error as Error, {
                  flow: 'inferUserInterestsFlow.updateUser',
                  userId: userId,
              });
            }
          }
        }

        console.log('Finished interest inference.');
        return {
          processedUserCount: userIds.length,
          totalActivityCount,
          updatedUsers,
        };
    } catch (error) {
        await logError(error as Error, { flow: 'inferUserInterestsFlow' });
        return { processedUserCount: 0, totalActivityCount: 0, updatedUsers: [] };
    }
  }
);
