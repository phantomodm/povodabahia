
"use server";

import { db } from '@/lib/firebase-admin';
import { logError } from './logging';
import { getAuthenticatedUser } from '@/lib/get-authenticated-user';
import { revalidatePath } from 'next/cache';
import { z } from 'zod';

const ApiKeySchema = z.object({
    apiKey: z.string().min(10, "A chave de API parece ser muito curta."),
});

/**
 * Updates a seller's Google AI API key in their profile.
 * In a real app, the key would be encrypted before storing.
 */
export async function updateSellerApiKey(formData: FormData) {
    const user = await getAuthenticatedUser();
    // For this prototype, we'll assume the authenticated user is the seller.
    // In a real multi-tenant app, you'd have a more robust seller identification system.
    if (!user) {
        return { error: 'Usuário não autenticado.' };
    }
    const sellerId = user.uid; 

    const parsed = ApiKeySchema.safeParse({
        apiKey: formData.get("apiKey"),
    });

    if (!parsed.success) {
        return { error: parsed.error.errors[0].message };
    }

    try {
        const sellerRef = db.collection('users').doc(sellerId);
        
        // **IMPORTANT**: In a production environment, this key MUST be encrypted
        // before being stored in the database.
        // const encryptedKey = await encrypt(parsed.data.apiKey);
        const keyToStore = parsed.data.apiKey; // Storing plaintext for prototype purposes ONLY.

        await sellerRef.set({
            googleApiKey: keyToStore,
        }, { merge: true });

        revalidatePath('/[lang]/seller/settings');
        return { success: true };

    } catch (error) {
        await logError(error as Error, {
            flow: 'updateSellerApiKey',
            sellerId,
        });
        return { error: 'Falha ao salvar a chave de API.' };
    }
}


/**
 * Retrieves a seller's profile, including sensitive keys.
 * This should be a protected action, only callable by authorized server-side logic.
 * @param sellerId The seller's unique ID.
 * @returns The seller's profile data or null if not found.
 */
export async function getSellerProfile(sellerId?: string) {
  let finalSellerId = sellerId;

  // If no sellerId is provided, default to the currently authenticated user.
  // This is the secure way for a seller to fetch their OWN profile.
  if (!finalSellerId) {
     const user = await getAuthenticatedUser();
     if (!user) return null;
     finalSellerId = user.uid;
  }

  try {
    const sellerRef = db.collection('users').doc(finalSellerId);
    const docSnap = await sellerRef.get();

    if (docSnap.exists) {
      const data = docSnap.data();
      // **IMPORTANT**: In production, you would decrypt the key here before returning it.
      // data.googleApiKey = await decrypt(data.googleApiKey);
      return { id: docSnap.id, ...data };
    } else {
      return null;
    }
  } catch (error) {
    await logError(error as Error, { flow: 'getSellerProfile', sellerId: finalSellerId });
    return null;
  }
}

const availabilitySchema = z.object({
  hours: z.array(z.object({
    day: z.string(),
    startTime: z.string().regex(/^([01]\d|2[0-3]):([0-5]\d)$/, { message: "Formato de hora inválido. Use HH:MM" }),
    endTime: z.string().regex(/^([01]\d|2[0-3]):([0-5]\d)$/, { message: "Formato de hora inválido. Use HH:MM" }),
    enabled: z.boolean(),
  })),
  dateOverrides: z.array(z.object({
    date: z.string(),
    isUnavailable: z.boolean()
  })),
});

/**
 * Updates a provider's availability settings.
 */
export async function updateProviderAvailability(data: any) {
  const user = await getAuthenticatedUser();
  if (!user) {
    return { error: 'Usuário não autenticado.' };
  }

  const parsed = availabilitySchema.safeParse(data);

  if (!parsed.success) {
    console.log(parsed.error.flatten());
    return { error: "Dados de disponibilidade inválidos." };
  }
  
  try {
    const userRef = db.collection('users').doc(user.uid);
    await userRef.set({ availability: parsed.data }, { merge: true });
    
    revalidatePath('/[lang]/seller/settings');
    return { success: true };

  } catch (error) {
     await logError(error as Error, {
        flow: 'updateProviderAvailability',
        userId: user.uid,
    });
    return { error: 'Falha ao atualizar a disponibilidade.' };
  }
}

/**
 * Updates a provider's real-time availability status for immediate jobs.
 */
export async function updateImmediateAvailabilityStatus(isAvailable: boolean) {
    const user = await getAuthenticatedUser();
    if (!user) {
        return { error: 'Usuário não autenticado.' };
    }

    try {
        const userRef = db.collection('users').doc(user.uid);
        await userRef.update({
            isAvailableForImmediateJobs: isAvailable
        });
        
        // No revalidation needed as this is for real-time state, not rendered content.
        return { success: true };

    } catch (error) {
        await logError(error as Error, {
            flow: 'updateImmediateAvailabilityStatus',
            userId: user.uid,
            isAvailable
        });
        return { error: 'Falha ao atualizar o status de disponibilidade.' };
    }
}
