
"use server";

import { db } from '@/lib/firebase-admin';
import { logError } from './logging';
import { getAuthenticatedUser } from '@/lib/get-authenticated-user';
import { z } from 'zod';
import { revalidatePath } from 'next/cache';

const ImmediateRequestSchema = z.object({
  serviceType: z.string().min(1, "O tipo de serviço é obrigatório."),
  problemDescription: z.string().min(10, "A descrição do problema deve ter pelo menos 10 caracteres."),
});

// Helper function to check availability
const isAvailableNow = (availability: any) => {
    if (!availability || !availability.hours) return false;

    const now = new Date();
    const today = now.toLocaleDateString('pt-BR', { weekday: 'long' }).split('-')[0]; // ex: 'segunda-feira'
    const currentTime = now.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit', hour12: false }); // ex: '14:30'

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

    // 1. Find all providers for the requested service type
    const providersSnapshot = await db.collection('services')
        .where('mainService', '==', serviceType)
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
        status: 'searching', // searching -> assigned -> completed
        createdAt: new Date(),
        notifiedProviders: availableProviders.map(p => p.id),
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
