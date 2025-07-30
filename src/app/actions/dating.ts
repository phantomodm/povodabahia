
'use server';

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
    console.error('Error liking user:', error);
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
        console.error('Error fetching users who liked me:', error);
        return { error: 'Failed to fetch likes.' };
    }
}


export async function getPotentialMatches() {
    const currentUser = await getAuthenticatedUser();
    if (!currentUser) {
        return { error: 'User not authenticated.' };
    }

    try {
        // In a real app, this would be a complex query with filtering based on preferences,
        // location, and excluding users already interacted with.
        // For this prototype, we'll fetch a few random users.
        const snapshot = await db.collection('users').where('datingUsername', '!=', null).limit(10).get();
        const potentialMatches = snapshot.docs
            .map(doc => ({ id: doc.id, ...doc.data() }))
            // Exclude the current user from their own match list
            .filter(user => user.id !== currentUser.uid);

        return { data: potentialMatches };
    } catch (error) {
        console.error('Error getting potential matches:', error);
        return { error: 'Failed to fetch potential matches.' };
    }
}
