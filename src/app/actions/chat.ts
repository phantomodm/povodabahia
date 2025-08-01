
"use server";

import 'dotenv/config';
import admin from 'firebase-admin';
import { getApps } from 'firebase-admin/app';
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


import { FieldValue } from "firebase-admin/firestore";
import { revalidatePath } from "next/cache";
import { getUserProfile } from "./users";

// This constant should be kept in sync with the default value in Firebase Remote Config
const DATING_CHAT_MESSAGE_LIMIT = 5;

/**
 * Creates a composite chat ID from two user IDs for Dating.
 * The IDs are sorted alphabetically to ensure consistency.
 * @param userId1 The ID of the first user.
 * @param userId2 The ID of the second user.
 * @returns A consistent, unique chat ID.
 */
function getDatingChatId(userId1: string, userId2: string): string {
  return [userId1, userId2].sort().join('_');
}


/**
 * Creates a composite chat ID from two user IDs for Services.
 * @param userId1 The ID of the first user.
 * @param userId2 The ID of the second user.
 * @returns A consistent, unique chat ID.
 */
function getServiceChatId(userId1: string, userId2: string): string {
  return [userId1, userId2].sort().join('_');
}


/**
 * Sends a message from one user to another in a specific chat, with subscription checks.
 * @param senderId The ID of the user sending the message.
 * @param receiverId The ID of the user receiving the message.
 * @param content The text content of the message.
 * @param chatType The type of chat ('dating' or 'service').
 */
export async function sendMessage(senderId: string, receiverId: string, content: string, chatType: 'dating' | 'service') {
    if (!senderId || !receiverId || !content.trim()) {
        return { error: "Invalid message data." };
    }

    const chatId = chatType === 'dating' ? getDatingChatId(senderId, receiverId) : getServiceChatId(senderId, receiverId);
    const collectionPath = chatType === 'dating' ? "dating_chats" : "service_chats";

    const chatRef = db.collection(collectionPath).doc(chatId);
    const messagesRef = chatRef.collection("messages");

    try {
        // --- Subscription Limit Check for Dating ---
        if (chatType === 'dating') {
            const userProfile = await getUserProfile(senderId);
            const isPremium = userProfile?.subscriptionTier === 'premium';

            if (!isPremium) {
                // The limit is checked on the server for security.
                const messagesSnapshot = await messagesRef.where('senderId', '==', senderId).get();
                if (messagesSnapshot.size >= DATING_CHAT_MESSAGE_LIMIT) {
                    return { error: "Você atingiu o limite de mensagens para este chat. Faça um upgrade para continuar a conversa." };
                }
            }
        }
        // --- End Subscription Check ---

        await messagesRef.add({
            senderId,
            content,
            timestamp: FieldValue.serverTimestamp(),
        });
        
        await chatRef.set({
            lastMessage: content,
            lastMessageTimestamp: FieldValue.serverTimestamp(),
            participants: [senderId, receiverId]
        }, { merge: true });

        // Revalidate the chat page path for both participants
        const langAgnosticPath = `/[lang]/${collectionPath.replace('_chats', '')}/chat/${receiverId}`;
        revalidatePath(langAgnosticPath);
        revalidatePath(langAgnosticPath.replace(receiverId, senderId));


        return { success: true };

    } catch (error) {
        await logError(error as Error, {
            flow: 'sendMessage',
            senderId,
            receiverId,
            chatType,
        });
        return { error: "Failed to send message." };
    }
}
