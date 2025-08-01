
"use server";

import { db } from '@/lib/firebase-admin';
import { logError } from './logging';
import { getAuthenticatedUser } from '@/lib/get-authenticated-user';
import { revalidatePath } from 'next/cache';
import { z } from 'zod';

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
                // The provider ID in quote_requests is the ID of the document in the 'services' collection
                const providerDoc = await db.collection('services').doc(data.providerId).get();
                if (providerDoc.exists) {
                    providerName = providerDoc.data()?.name || "Nome não disponível";
                }
            }

            return {
                id: doc.id,
                ...data,
                providerName,
                createdAt: data.createdAt.toDate().toISOString(),
                type: 'quote' // Add a type identifier
            }
        }));

        const immediateRequestsSnapshot = await db.collection('immediate_requests')
            .where('userId', '==', user.uid)
            .orderBy('createdAt', 'desc')
            .get();

        const immediateRequests = immediateRequestsSnapshot.docs.map(doc => {
            const data = doc.data();
            return {
                id: doc.id,
                ...data,
                createdAt: data.createdAt.toDate().toISOString(),
                type: 'immediate' // Add a type identifier
            }
        });
        
        const allRequests = [...quotes, ...immediateRequests];
        allRequests.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

        return { data: allRequests };

    } catch (error) {
        await logError(error as Error, {
            flow: 'getQuotesForUser',
            userId: user.uid,
        });
        return { error: 'Failed to fetch requests.', data: [] };
    }
}


/**
 * Fetches all quote requests for the currently authenticated service provider.
 */
export async function getQuotesForProvider() {
    const provider = await getAuthenticatedUser();
    if (!provider) {
        return { error: 'Provider not authenticated.', data: [] };
    }

    try {
        // Find the service document that corresponds to the logged-in user's ID
        const serviceQuery = await db.collection('services').where('userId', '==', provider.uid).limit(1).get();
        if (serviceQuery.empty) {
            return { error: 'No service provider profile found for this user.', data: [] };
        }
        const serviceDocId = serviceQuery.docs[0].id;
        
        // Now query for quotes directed at this service document ID
        const quotesSnapshot = await db.collection('quote_requests')
            .where('providerId', '==', serviceDocId)
            .orderBy('createdAt', 'desc')
            .get();

        if (quotesSnapshot.empty) {
            return { data: [] };
        }

        const quotes = await Promise.all(quotesSnapshot.docs.map(async (doc) => {
            const data = doc.data();
            
            let userName = "Cliente não encontrado";
            if (data.userId) {
                const userDoc = await db.collection('users').doc(data.userId).get();
                if (userDoc.exists) {
                    userName = userDoc.data()?.name || "Cliente anônimo";
                }
            }

            return {
                id: doc.id,
                ...data,
                userName,
                createdAt: data.createdAt.toDate().toISOString(),
            }
        }));

        return { data: quotes };

    } catch (error) {
        await logError(error as Error, {
            flow: 'getQuotesForProvider',
            providerId: provider.uid,
        });
        return { error: 'Failed to fetch quotes.', data: [] };
    }
}


const SubmitQuoteSchema = z.object({
  requestId: z.string().min(1),
  amount: z.coerce.number().positive("O valor do orçamento deve ser positivo."),
});

/**
 * Allows a provider to submit a price quote for a specific request.
 */
export async function submitQuoteToUser(prevState: any, formData: FormData) {
    const provider = await getAuthenticatedUser();
    if (!provider) {
        return { error: "Você precisa estar logado para enviar um orçamento." };
    }

    const parsed = SubmitQuoteSchema.safeParse({
        requestId: formData.get('requestId'),
        amount: formData.get('amount'),
    });

    if (!parsed.success) {
        return { error: parsed.error.errors[0].message };
    }

    try {
        const { requestId, amount } = parsed.data;
        const requestRef = db.collection('quote_requests').doc(requestId);

        // TODO: Add a check to ensure the logged-in provider is the one assigned to this request.

        await requestRef.update({
            amount,
            status: 'quote_sent',
            quotedAt: new Date(),
        });

        revalidatePath('/[lang]/seller/quotes');
        return { success: true };
    } catch (error) {
        await logError(error as Error, {
            flow: 'submitQuoteToUser',
            providerId: provider.uid,
        });
        return { error: "Falha ao enviar orçamento." };
    }
}

