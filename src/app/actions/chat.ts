
"use server";

import { db } from "@/lib/firebase-admin";
import { FieldValue } from "firebase-admin/firestore";
import { revalidatePath } from "next/cache";

/**
 * Creates a composite chat ID from two user IDs.
 * The IDs are sorted alphabetically to ensure consistency,
 * so getChatId(user1, user2) === getChatId(user2, user1).
 * @param userId1 The ID of the first user.
 * @param userId2 The ID of the second user.
 * @returns A consistent, unique chat ID.
 */
function getChatId(userId1: string, userId2: string): string {
  return [userId1, userId2].sort().join('_');
}


/**
 * Sends a message from one user to another in a specific chat.
 * @param senderId The ID of the user sending the message.
 * @param receiverId The ID of the user receiving the message.
 * @param content The text content of the message.
 */
export async function sendMessage(senderId: string, receiverId: string, content: string) {
    if (!senderId || !receiverId || !content.trim()) {
        return { error: "Invalid message data." };
    }

    const chatId = getChatId(senderId, receiverId);
    const chatRef = db.collection("service_chats").doc(chatId);
    const messagesRef = chatRef.collection("messages");

    try {
        await messagesRef.add({
            senderId,
            content,
            timestamp: FieldValue.serverTimestamp(),
        });
        
        // Optionally update the main chat doc with the last message info
        await chatRef.set({
            lastMessage: content,
            lastMessageTimestamp: FieldValue.serverTimestamp(),
            participants: [senderId, receiverId]
        }, { merge: true });

        // Revalidate the chat page path
        // Note: Dynamic path revalidation is complex. This might not work as expected
        // on its own without more configuration. Real-time listeners on the client
        // are the primary way the UI will update.
        revalidatePath(`/[lang]/services/chat/${receiverId}`);
        revalidatePath(`/[lang]/services/chat/${senderId}`);


        return { success: true };

    } catch (error) {
        console.error("Error sending message:", error);
        return { error: "Failed to send message." };
    }
}
