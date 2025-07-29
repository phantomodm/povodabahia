
'use server';

import { db } from '@/lib/firebase-admin';
import { getAuthenticatedUser } from '@/lib/get-authenticated-user';
import { revalidatePath } from 'next/cache';
import { z } from 'zod';

/**
 * Retrieves a user's profile from the 'users' collection in Firestore.
 * @param uid The user's unique ID.
 * @returns The user's profile data or null if not found.
 */
export async function getUserProfile(uid: string) {
  if (!uid) return null;

  try {
    const userRef = db.collection('users').doc(uid);
    const docSnap = await userRef.get();

    if (docSnap.exists) {
      return { id: docSnap.id, ...docSnap.data() };
    } else {
      // User profile might not have been created yet.
      // For now, we can assume a 'free' tier.
      return { id: uid, subscriptionTier: 'free' };
    }
  } catch (error) {
    console.error('Error getting user profile:', error);
    // Return null or throw an error, depending on desired error handling.
    return null;
  }
}

const UpdateProfileSchema = z.object({
  name: z.string().min(2, 'O nome deve ter pelo menos 2 caracteres.'),
  bio: z.string().max(200, 'A bio não pode exceder 200 caracteres.').optional(),
});

/**
 * Updates a user's profile in Firestore.
 * @param formData The form data containing the user's new profile information.
 * @returns An object indicating success or an error message.
 */
export async function updateUserProfile(formData: FormData) {
  const user = await getAuthenticatedUser();
  if (!user) {
    return { error: 'Usuário não autenticado.' };
  }

  const parsed = UpdateProfileSchema.safeParse({
    name: formData.get('name'),
    bio: formData.get('bio'),
  });

  if (!parsed.success) {
    return { error: parsed.error.errors[0].message };
  }

  try {
    const userRef = db.collection('users').doc(user.uid);
    await userRef.set(
      {
        name: parsed.data.name,
        bio: parsed.data.bio,
      },
      { merge: true }
    );

    revalidatePath('/[lang]/profile');
    return { success: true };
  } catch (error) {
    console.error('Error updating user profile:', error);
    return { error: 'Falha ao atualizar o perfil.' };
  }
}
