
'use server';

import { db } from '@/lib/firebase-admin';
import { logError } from './logging';
import { getAuthenticatedUser } from '@/lib/get-authenticated-user';
import { z } from 'zod';
import { revalidatePath } from 'next/cache';
import { FieldValue } from 'firebase-admin/firestore';
import { remoteConfig } from '@/lib/firebase';
import { getUserProfile } from './users';

const ImmediateRequestSchema = z.object({
  serviceType: z.string().min(1, "O tipo de serviço é obrigatório."),
  problemDescription: z.string().min(10, "A descrição do problema deve ter pelo menos 10 caracteres."),
});

// Helper function to check availability
const isAvailableNow = (availability: any) => {
    if (!availability || !availability.hours) return false;

    const now = new Date();
    // Adjust for UTC-3 (Bahia time) - This is a simplification. A robust solution would use a timezone library.
    now.setHours(now.getHours() - 3);

    const dayOfWeek = ['domingo', 'segunda-feira', 'terça-feira', 'quarta-feira', 'quinta-feira', 'sexta-feira', 'sábado'];
    const today = dayOfWeek[now.getDay()];
    const currentTime = now.toTimeString().substring(0, 5); // ex: '14:30'

    const todayOverride = availability.dateOverrides?.find((o: any) => o.date === now.toISOString().split('T')[0]);
    if (todayOverride?.isUnavailable) {
        return false;
    }

    const todayHours = availability.hours.find((h: any) => h.day.toLowerCase() === today.toLowerCase());
    if (!todayHours || !todayHours.enabled) {
        return false;
    }

    return currentTime >= todayHours.startTime && currentTime <= todayHours.endTime;
}

/**
 * Handles an immediate service request by finding available providers and notifying them.
 * @param prevState The previous form state.
 * @param formData The form data from the immediate request.
 */
export async function sendImmediateRequest(prevState: any, formData: FormData) {
  const user = await getAuthenticatedUser();
  if (!user) {
    return { error: "Você precisa estar logado para solicitar um serviço." };
  }

  const parsed = ImmediateRequestSchema.safeParse({
    serviceType: formData.get('serviceType'),
    problemDescription: formData.get('problemDescription'),
  });

  if (!parsed.success) {
    return { error: parsed.error.errors[0].message };
  }

  try {
    const { serviceType, problemDescription } = parsed.data;

    // 1. Find all providers for the requested service type who have a 'vendor' subscription
    const providersSnapshot = await db.collection('services')
        .where('mainService', '==', serviceType)
        // This is a new condition to ensure only subscribed providers get leads
        .where('subscriptionTier', '==', 'vendor') 
        .get();

    if (providersSnapshot.empty) {
      return { success: true, error: null, foundProviders: 0 };
    }

    // 2. Filter providers by current availability
    const availableProviders = providersSnapshot.docs.filter(doc => {
        const providerData = doc.data();
        return isAvailableNow(providerData.availability);
    });
    
    // 3. Create the request document
    const requestRef = await db.collection('immediate_requests').add({
        userId: user.uid,
        userName: user.name || user.email,
        serviceType,
        description: problemDescription,
        status: 'searching', // searching -> assigned -> paid -> on_route -> completed -> canceled
        createdAt: new Date(),
        notifiedProviders: availableProviders.map(p => p.id),
        assignedProviderId: null,
    });
    
    // 4. (Future Step) Send push notifications via FCM
    if (availableProviders.length > 0) {
        const fcmTokens = availableProviders.map(p => p.data().fcmToken).filter(Boolean);
        console.log(`[Simulation] Sending FCM notification for request ${requestRef.id} to ${fcmTokens.length} tokens.`);
    }

    revalidatePath('/[lang]/profile/requests');

    return { 
        success: true,
        error: null,
        foundProviders: availableProviders.length,
    };
    
  } catch (error) {
    const errorMessage = "Falha ao enviar a solicitação.";
    await logError(error as Error, {
      flow: 'sendImmediateRequest',
      userId: user.uid,
    });
    return { success: false, error: errorMessage, foundProviders: 0 };
  }
}

/**
 * Allows a user to cancel an immediate request they submitted.
 * @param requestId The ID of the immediate request to cancel.
 */
export async function cancelImmediateRequest(requestId: string) {
    const user = await getAuthenticatedUser();
    if (!user) {
        return { error: "Usuário não autenticado." };
    }

    if (!requestId) {
        return { error: "ID da solicitação é obrigatório." };
    }

    try {
        const requestRef = db.collection('immediate_requests').doc(requestId);
        const requestDoc = await requestRef.get();

        if (!requestDoc.exists) {
            return { error: "Solicitação não encontrada." };
        }

        const requestData = requestDoc.data();
        if (requestData?.userId !== user.uid) {
            return { error: "Você não tem permissão para cancelar esta solicitação." };
        }

        if (requestData.status !== 'searching') {
            return { error: "Esta solicitação não pode mais ser cancelada." };
        }

        await requestRef.update({
            status: 'canceled'
        });

        revalidatePath('/[lang]/profile/requests');
        return { success: true };

    } catch (error) {
        await logError(error as Error, {
            flow: 'cancelImmediateRequest',
            userId: user.uid,
            requestId,
        });
        return { error: "Falha ao cancelar a solicitação." };
    }
}


/**
 * Fetches all quote requests for the currently authenticated service provider.
 * This will now also fetch immediate requests that have been broadcast to them.
 */
export async function getRequestsForProvider() {
    const provider = await getAuthenticatedUser();
    if (!provider) {
        return { error: 'Provider not authenticated.', data: [] };
    }

    // Check if the provider has an active subscription
    const providerProfile = await getUserProfile(provider.uid);
    if (providerProfile?.subscriptionTier !== 'vendor') {
        // Return empty data if not subscribed, preventing access to leads.
        return { data: [] };
    }

    try {
        // Find the service document that corresponds to the logged-in user's ID
        const serviceQuery = await db.collection('services').where('userId', '==', provider.uid).limit(1).get();
        if (serviceQuery.empty) {
            return { error: 'No service provider profile found for this user.', data: [] };
        }
        const serviceDocId = serviceQuery.docs[0].id;
        
        // --- Fetch Standard Quote Requests ---
        const quotesSnapshot = await db.collection('quote_requests')
            .where('providerId', '==', serviceDocId)
            .orderBy('createdAt', 'desc')
            .get();

        const quoteRequests = await Promise.all(quotesSnapshot.docs.map(async (doc) => {
            const data = doc.data();
            let userName = "Cliente não encontrado";
            if (data.userId) {
                const userDoc = await db.collection('users').doc(data.userId).get();
                if (userDoc.exists) {
                    userName = userDoc.data()?.name || "Cliente anônimo";
                }
            }
            return { id: doc.id, ...data, userName, createdAt: data.createdAt.toDate().toISOString(), type: 'quote' };
        }));


        // --- Fetch Immediate Job Requests ---
        // Get jobs where this provider was notified and the job is still searching
        const immediateSnapshot = await db.collection('immediate_requests')
            .where('notifiedProviders', 'array-contains', serviceDocId)
            .where('status', '==', 'searching')
            .orderBy('createdAt', 'desc')
            .get();
        
        // Get jobs that this provider has already accepted
        const assignedSnapshot = await db.collection('immediate_requests')
            .where('assignedProviderId', '==', serviceDocId)
            .orderBy('createdAt', 'desc')
            .get();

        const immediateRequests = [...immediateSnapshot.docs, ...assignedSnapshot.docs]
            // Remove duplicates in case a job is in both snapshots (shouldn't happen with correct status logic)
            .filter((doc, index, self) => index === self.findIndex((d) => d.id === doc.id)) 
            .map(doc => {
                const data = doc.data();
                return { id: doc.id, ...data, createdAt: data.createdAt.toDate().toISOString(), type: 'immediate' };
            });

        // --- Combine and Sort ---
        const allRequests = [...quoteRequests, ...immediateRequests];
        allRequests.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

        return { data: allRequests };

    } catch (error) {
        await logError(error as Error, { flow: 'getRequestsForProvider', providerId: provider.uid });
        return { error: 'Failed to fetch requests.', data: [] };
    }
}


/**
 * Allows a provider to accept an immediate job request.
 * Uses a transaction to ensure only one provider can accept the job.
 * @param requestId The ID of the immediate request to accept.
 */
export async function acceptImmediateRequest(requestId: string) {
    const provider = await getAuthenticatedUser();
    if (!provider) {
        return { error: 'Provider not authenticated.' };
    }

    const serviceQuery = await db.collection('services').where('userId', '==', provider.uid).limit(1).get();
    if (serviceQuery.empty) {
        return { error: 'No service provider profile found for this user.' };
    }
    const serviceDoc = serviceQuery.docs[0];
    const serviceDocId = serviceDoc.id;
    
    const requestRef = db.collection('immediate_requests').doc(requestId);

    try {
        await db.runTransaction(async (transaction) => {
            const requestDoc = await transaction.get(requestRef);
            if (!requestDoc.exists) {
                throw new Error("Solicitação não encontrada. Outro profissional pode ter aceitado.");
            }
            const requestData = requestDoc.data();
            if (requestData?.status !== 'searching') {
                throw new Error("Esta solicitação não está mais disponível.");
            }

            // --- Fee Calculation ---
            // For now, using hardcoded values. In a real app, get this from Remote Config.
            const transportationFee = 10.00; // R$ 10,00
            const platformFeePercentage = 5; // 5%
            const platformFee = (transportationFee * (platformFeePercentage / 100));
            const totalAmount = transportationFee + platformFee;
            // --- End Fee Calculation ---

            transaction.update(requestRef, {
                status: 'assigned', // This means assigned, but pending payment
                assignedProviderId: serviceDocId,
                providerName: serviceDoc.data().name || 'Profissional',
                assignedAt: FieldValue.serverTimestamp(),
                fees: {
                    transportation: transportationFee,
                    platform: platformFee,
                },
                totalAmount: totalAmount
            });
        });

        revalidatePath('/[lang]/seller/requests');
        revalidatePath('/[lang]/profile/requests');
        return { success: true };
    } catch (error) {
        await logError(error as Error, {
            flow: 'acceptImmediateRequest',
            providerId: provider.uid,
            requestId
        });
        const errorMessage = error instanceof Error ? error.message : "Falha ao aceitar o serviço.";
        return { error: errorMessage };
    }
}

/**
 * Updates the status of an immediate request.
 * @param requestId The ID of the immediate request to update.
 * @param newStatus The new status to set ('on_route' or 'completed').
 */
export async function updateImmediateRequestStatus(requestId: string, newStatus: 'on_route' | 'completed') {
  const provider = await getAuthenticatedUser();
  if (!provider) {
    return { error: 'Provider not authenticated.' };
  }

  const serviceQuery = await db.collection('services').where('userId', '==', provider.uid).limit(1).get();
  if (serviceQuery.empty) {
    return { error: 'No service provider profile found for this user.' };
  }
  const serviceDocId = serviceQuery.docs[0].id;

  const requestRef = db.collection('immediate_requests').doc(requestId);

  try {
    const requestDoc = await requestRef.get();
    if (!requestDoc.exists) {
      return { error: 'Request not found.' };
    }
    const requestData = requestDoc.data();

    // Security check: ensure the provider updating the status is the one assigned to the job.
    if (requestData?.assignedProviderId !== serviceDocId) {
      return { error: 'You are not authorized to update this request.' };
    }
    
    // Logic check: Can only go to 'on_route' from 'paid' status
    if (newStatus === 'on_route' && requestData.status !== 'paid') {
        return { error: 'Cannot start route until payment is confirmed.' };
    }

    await requestRef.update({
      status: newStatus,
    });

    revalidatePath('/[lang]/seller/requests');
    revalidatePath('/[lang]/profile/requests');

    return { success: true };
  } catch (error) {
    await logError(error as Error, {
      flow: 'updateImmediateRequestStatus',
      providerId: provider.uid,
      requestId,
      newStatus,
    });
    return { error: 'Failed to update request status.' };
  }
}
