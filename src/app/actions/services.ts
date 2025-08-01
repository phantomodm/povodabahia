
"use server";

import { db } from '@/lib/firebase-admin';
import { logError } from './logging';
import { getAuthenticatedUser } from '@/lib/get-authenticated-user';
import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { estimateServiceCost } from '@/ai/flows/estimate-service-cost';

/**
 * Fetches service providers from the dedicated 'services' collection.
 * @returns An object containing a list of service providers.
 */
export async function getServiceProviders() {
    try {
        const servicesSnapshot = await db.collection('services').get();
        if (servicesSnapshot.empty) {
            return { providers: [] };
        }

        const providers = servicesSnapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
        }));

        // The distinction between company/worker is now a property on the service doc
        // For now, we return a single unified list.
        return { providers };

    } catch (error) {
        await logError(error as Error, { flow: 'getServiceProviders' });
        return { providers: [] };
    }
}


const QuoteRequestSchema = z.object({
    providerId: z.string().min(1),
    problemDescription: z.string().min(20, "Por favor, descreva o problema com mais detalhes."),
    // In a future version, we would validate photo URLs here
});

/**
 * Handles the submission of a quote request from a user to a service provider.
 * @param prevState The previous state of the form.
 * @param formData The form data from the quote request.
 */
export async function requestQuote(prevState: any, formData: FormData) {
    const user = await getAuthenticatedUser();
    if (!user) {
        return { error: "Você precisa estar logado para solicitar um orçamento." };
    }

    const parsed = QuoteRequestSchema.safeParse({
        providerId: formData.get('providerId'),
        problemDescription: formData.get('problemDescription'),
    });

    if (!parsed.success) {
        return { error: parsed.error.errors[0].message };
    }

    try {
        const { providerId, problemDescription } = parsed.data;

        const providerDoc = await db.collection('services').doc(providerId).get();
        if (!providerDoc.exists) {
            return { error: "Provedor de serviço não encontrado." };
        }
        const providerData = providerDoc.data()!;

        // Call the AI flow to get an estimate
        const aiEstimate = await estimateServiceCost({
            serviceType: providerData.mainService,
            description: problemDescription
        });

        await db.collection('quote_requests').add({
            userId: user.uid,
            providerId: providerId,
            description: problemDescription,
            status: 'pending_analysis',
            createdAt: new Date(),
            aiEstimate: aiEstimate, // Save the AI estimate to the request
        });

        revalidatePath(`/services/quote/${providerId}`);
        return { success: true, error: null };

    } catch (error) {
        const errorMessage = "Falha ao enviar a solicitação de orçamento.";
        await logError(error as Error, {
            flow: 'requestQuote',
            userId: user.uid,
        });
        return { success: false, error: errorMessage };
    }
}
