
"use server";

import { db } from "@/lib/firebase-admin";

/**
 * Retrieves a user's profile from the 'users' collection in Firestore.
 * @param uid The user's unique ID.
 * @returns The user's profile data or null if not found.
 */
export async function getUserProfile(uid: string) {
  if (!uid) return null;

  try {
    const userRef = db.collection("users").doc(uid);
    const docSnap = await userRef.get();

    if (docSnap.exists) {
      return { id: docSnap.id, ...docSnap.data() };
    } else {
      // User profile might not have been created yet.
      // For now, we can assume a 'free' tier.
      return { id: uid, subscriptionTier: 'free' };
    }
  } catch (error) {
    console.error("Error getting user profile:", error);
    // Return null or throw an error, depending on desired error handling.
    return null;
  }
}

