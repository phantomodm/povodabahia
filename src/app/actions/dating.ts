
'use server';

import { db } from '@/lib/firebase-admin';
import admin from 'firebase-admin';
import { logError } from './logging';
import { FieldValue } from 'firebase-admin/firestore';
import { revalidatePath } from 'next/cache';
import { getAuthenticatedUser } from '@/lib/get-authenticated-user';
import { getUserProfile } from './users';

/**
 * Records a "like" from the current authenticated user to another user.
 * Checks for a mutual like (a "match") and creates a chat if one occurs.
 * @param likedUserId The ID of the user being liked.
 * @returns An object indicating success, whether it was a match, and the match's name.
 */
export async function likeUser(likedUserId: string) {
  const currentUser = await getAuthenticatedUser();
  if (!currentUser) {
    return { error: 'User not authenticated.' };
  }
  const currentUserId = currentUser.uid;

  if (currentUserId === likedUserId) {
    return { error: "You can't like yourself." };
  }

  const likedUserRef = db.collection('users').doc(likedUserId);
  const currentUserRef = db.collection('users').doc(currentUserId);

  const likedReceivedRef = likedUserRef.collection('likesReceived').doc(currentUserId);
  const currentUserLikesSentRef = currentUserRef.collection('likesSent').doc(likedUserId);

  try {
    // Transaction to ensure atomicity
    const matchData = await db.runTransaction(async (transaction) => {
      // 1. Record the like
      transaction.set(likedReceivedRef, { likedAt: FieldValue.serverTimestamp() });
      transaction.set(currentUserLikesSentRef, { likedAt: FieldValue.serverTimestamp() });

      // 2. Check for a mutual like (if the other user has already liked the current user)
      const otherUserLikeDoc = await transaction.get(
        currentUserRef.collection('likesReceived').doc(likedUserId)
      );

      if (otherUserLikeDoc.exists) {
        // It's a match!
        const chatId = [currentUserId, likedUserId].sort().join('_');
        const chatRef = db.collection('dating_chats').doc(chatId);
        
        const likedUserProfile = await getUserProfile(likedUserId);

        // Create the chat document
        transaction.set(chatRef, {
          participants: [currentUserId, likedUserId],
          createdAt: FieldValue.serverTimestamp(),
          lastMessage: `Vocês deram match! Comece a conversa.`,
          lastMessageTimestamp: FieldValue.serverTimestamp(),
          participantDetails: {
            [currentUserId]: { name: currentUser.name || currentUser.email, avatar: currentUser.picture || '' },
            [likedUserId]: { name: likedUserProfile?.name || 'Alguém', avatar: likedUserProfile?.photos?.[0] || '' }
          }
        });
        
        return { isMatch: true, matchName: likedUserProfile?.name || 'Alguém' };
      }
      
      return { isMatch: false };
    });

    revalidatePath('/[lang]/dating/likes');
    return { success: true, ...matchData };
    
  } catch (error) {
    await logError(error as Error, {
        flow: 'likeUser',
        currentUserId,
        likedUserId,
    });
    return { error: 'Failed to process like.' };
  }
}


/**
 * Fetches the profiles of users who have liked the currently authenticated user.
 * This is a premium feature.
 * @returns A list of user profiles who have liked the current user.
 */
export async function getUsersWhoLikedMe() {
    const currentUser = await getAuthenticatedUser();
    if (!currentUser) {
        return { error: 'User not authenticated.' };
    }
    const userProfile = await getUserProfile(currentUser.uid);

    // Enforce premium subscription
    if (userProfile?.subscriptionTier !== 'premium') {
        return { error: 'This feature is for premium members only.' };
    }

    try {
        const likesSnapshot = await db.collection('users').doc(currentUser.uid).collection('likesReceived').orderBy('likedAt', 'desc').get();

        if (likesSnapshot.empty) {
            return { data: [] };
        }

        const likerIds = likesSnapshot.docs.map(doc => doc.id);
        
        if (likerIds.length === 0) {
            return { data: [] };
        }

        const userDocs = await db.collection('users').where(admin.firestore.FieldPath.documentId(), 'in', likerIds).get();

        const usersData = userDocs.docs.map(doc => ({ id: doc.id, ...doc.data() }));

        return { data: usersData };
    } catch (error) {
        await logError(error as Error, {
            flow: 'getUsersWhoLikedMe',
            currentUserId: currentUser.uid,
        });
        return { error: 'Failed to fetch likes.' };
    }
}


/**
 * Fetches potential matches for the current user based on their preferences.
 * @param filters Optional criteria to refine the search (e.g., age range).
 * @returns A list of potential user profiles to show in the browse/swipe interface.
 */
export async function getPotentialMatches(filters?: { minAge?: number; maxAge?: number; interests?: string[]; }) {
  const currentUser = await getAuthenticatedUser();
  if (!currentUser) {
    return { error: 'User not authenticated.' };
  }
  const currentUserId = currentUser.uid;

  try {
    const userProfile = await getUserProfile(currentUserId);
    if (!userProfile || !userProfile.gender || !userProfile.interestedIn) {
      return { error: 'User profile is incomplete. Please finish onboarding.' };
    }

    // 1. Determine which gender(s) to query for
    let queryGender: string | null = null;
    if (userProfile.interestedIn === 'male' || userProfile.interestedIn === 'female') {
      queryGender = userProfile.interestedIn;
    } 
    // If 'everyone', we don't filter by gender.

    // 2. Fetch users who have already been interacted with (liked or disliked)
    const likesSentSnapshot = await db.collection('users').doc(currentUserId).collection('likesSent').get();
    const dislikesSentSnapshot = await db.collection('users').doc(currentUserId).collection('dislikesSent').get();
    
    const interactedUserIds = new Set([
        ...likesSentSnapshot.docs.map(doc => doc.id),
        ...dislikesSentSnapshot.docs.map(doc => doc.id),
        currentUserId // Exclude the user themselves
    ]);

    // 3. Build the base query
    let baseQuery: admin.firestore.Query = db.collection('users').where('datingUsername', '!=', null);
    
    if (queryGender) {
        baseQuery = baseQuery.where('gender', '==', queryGender);
    }
    
    // 4. Apply user-defined filters
    if (filters?.minAge) {
      baseQuery = baseQuery.where('age', '>=', filters.minAge);
    }
    if (filters?.maxAge) {
      baseQuery = baseQuery.where('age', '<=', filters.maxAge);
    }
    if (filters?.interests && filters.interests.length > 0) {
      baseQuery = baseQuery.where('interests', 'array-contains-any', filters.interests);
    }


    // 5. Fetch potential matches
    const snapshot = await baseQuery.limit(50).get(); // Limit initial fetch for performance

    if (snapshot.empty) {
        return { data: [] };
    }

    // 6. Filter out already-interacted users and score the rest
    const potentialMatches = snapshot.docs
      .map(doc => ({ id: doc.id, ...doc.data() }))
      .filter(user => !interactedUserIds.has(user.id))
      .map((user: any) => {
        // Simple scoring based on shared interests
        const currentUserInterests = new Set(userProfile.interests || []);
        const potentialMatchInterests = new Set(user.interests || []);
        const sharedInterests = [...currentUserInterests].filter(interest => potentialMatchInterests.has(interest));
        
        let score = 0;
        score += sharedInterests.length * 10; // 10 points for each shared interest
        
        // Add bonus points if the user has at least one of the filtered interests
        if (filters?.interests && filters.interests.length > 0) {
            const hasFilteredInterest = filters.interests.some(fi => potentialMatchInterests.has(fi));
            if (hasFilteredInterest) {
                score += 50; // Give a significant boost
            }
        }

        return { ...user, score };
      })
      .sort((a, b) => b.score - a.score) // Sort by highest score
      .slice(0, 20); // Return the top 20 matches

    return { data: potentialMatches };

  } catch (error) {
    await logError(error as Error, {
        flow: 'getPotentialMatches',
        currentUserId: currentUserId,
        filters: filters,
    });
    return { error: 'Failed to fetch potential matches.' };
  }
}

/**
 * Records a "dislike" from the current authenticated user to another user.
 * @param dislikedUserId The ID of the user being disliked.
 */
export async function dislikeUser(dislikedUserId: string) {
    const currentUser = await getAuthenticatedUser();
    if (!currentUser) {
        return { error: 'User not authenticated.' };
    }
    const currentUserId = currentUser.uid;

    if (currentUserId === dislikedUserId) {
        return { error: "You can't dislike yourself." };
    }

    try {
        const currentUserRef = db.collection('users').doc(currentUserId);
        const dislikesSentRef = currentUserRef.collection('dislikesSent').doc(dislikedUserId);
        await dislikesSentRef.set({ dislikedAt: FieldValue.serverTimestamp() });
        return { success: true };
    } catch (error) {
        await logError(error as Error, {
            flow: 'dislikeUser',
            currentUserId,
            dislikedUserId,
        });
        return { error: 'Failed to process dislike.' };
    }
}

/**
 * Undoes the last dislike action for the current user. Premium feature.
 * @returns An object with the restored user profile or an error.
 */
export async function rewindLastDislike() {
    const currentUser = await getAuthenticatedUser();
    if (!currentUser) {
        return { error: 'User not authenticated.' };
    }
    const userProfile = await getUserProfile(currentUser.uid);

    // Enforce premium subscription
    if (userProfile?.subscriptionTier !== 'premium') {
        return { error: 'Rewind é uma funcionalidade premium.' };
    }

    try {
        const dislikesRef = db.collection('users').doc(currentUser.uid).collection('dislikesSent');
        const lastDislikeQuery = dislikesRef.orderBy('dislikedAt', 'desc').limit(1);
        const snapshot = await lastDislikeQuery.get();

        if (snapshot.empty) {
            return { error: 'Nenhuma ação para desfazer.' };
        }

        const lastDislikeDoc = snapshot.docs[0];
        const lastDislikedUserId = lastDislikeDoc.id;

        // Delete the dislike document
        await lastDislikeDoc.ref.delete();

        // Fetch the profile of the user that was just un-disliked
        const restoredUserProfile = await getUserProfile(lastDislikedUserId);

        return { success: true, restoredUser: restoredUserProfile };

    } catch (error) {
        await logError(error as Error, {
            flow: 'rewindLastDislike',
            currentUserId: currentUser.uid,
        });
        return { error: 'Falha ao desfazer a ação.' };
    }
}


/**
 * Fetches the profiles of users that the currently authenticated user has liked.
 * @returns A list of user profiles that the current user has liked.
 */
export async function getLikedUsers() {
    const currentUser = await getAuthenticatedUser();
    if (!currentUser) {
        return { error: 'User not authenticated.' };
    }

    try {
        const likesSnapshot = await db.collection('users').doc(currentUser.uid).collection('likesSent').orderBy('likedAt', 'desc').get();

        if (likesSnapshot.empty) {
            return { data: [] };
        }

        const likedUserIds = likesSnapshot.docs.map(doc => doc.id);
        
        if (likedUserIds.length === 0) {
            return { data: [] };
        }

        const userDocs = await db.collection('users').where(admin.firestore.FieldPath.documentId(), 'in', likedUserIds).get();

        const usersData = userDocs.docs.map(doc => ({ id: doc.id, ...doc.data() }));

        return { data: usersData };
    } catch (error) {
        await logError(error as Error, {
            flow: 'getLikedUsers',
            currentUserId: currentUser.uid,
        });
        return { error: 'Failed to fetch liked users.' };
    }
}
