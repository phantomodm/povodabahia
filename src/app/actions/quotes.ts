
"use server";

import { db } from '@/lib/firebase-admin';
import { logError } from './logging';
import { getAuthenticatedUser } from '@/lib/get-authenticated-user';

/**
 * Fetches all quote requests for the currently authenticated user.
 */
export async function getQuotesForUser() {
    const user = await getAuthenticatedUser();
    if (!user) {
        return { error: 'User not authenticated.', data: [] };
    }

    try {
        const quotesSnapshot = await db.collection('quote_requests')
            .where('userId', '==', user.uid)
            .orderBy('createdAt', 'desc')
            .get();

        if (quotesSnapshot.empty) {
            return { data: [] };
        }

        const quotes = await Promise.all(quotesSnapshot.docs.map(async (doc) => {
            const data = doc.data();
            
            // Fetch provider details to show their name
            let providerName = "Profissional não encontrado";
            if (data.providerId) {
                const providerDoc = await db.collection('users').doc(data.providerId).get();
                if (providerDoc.exists) {
                    providerName = providerDoc.data()?.name || "Nome não disponível";
                }
            }

            return {
                id: doc.id,
                ...data,
                providerName,
                createdAt: data.createdAt.toDate().toISOString(),
            }
        }));

        return { data: quotes };

    } catch (error) {
        await logError(error as Error, {
            flow: 'getQuotesForUser',
            userId: user.uid,
        });
        return { error: 'Failed to fetch quotes.', data: [] };
    }
}
