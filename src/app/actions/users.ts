
'use server';

import { db, auth } from '@/lib/firebase-admin';
import { logError } from './logging';
import { getAuthenticatedUser } from '@/lib/get-authenticated-user';
import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { inferPsychologicalProfileFlow } from '@/ai/flows/infer-psychological-profile';
import { unstable_noStore as noStore } from 'next/cache';

/**
 * Retrieves a user's profile from the 'users' collection in Firestore.
 * @param uid The user's unique ID.
 * @returns The user's profile data or null if not found.
 */
export async function getUserProfile(uid: string) {
  noStore(); // Opt out of caching for this function
  if (!uid) return null;

  try {
    const userRef = db.collection('users').doc(uid);
    const docSnap = await userRef.get();

    if (docSnap.exists) {
      return { id: docSnap.id, ...docSnap.data() };
    } else {
      // User profile might not have been created yet.
      // For now, we can assume a 'free' tier.
      const authUser = await auth.getUser(uid);
      return { 
        id: uid, 
        subscriptionTier: 'free',
        name: authUser.displayName,
        email: authUser.email,
        roles: ['user'], // Default role
      };
    }
  } catch (error) {
    await logError(error as Error, { flow: 'getUserProfile', uid });
    return null;
  }
}

const UpdateProfileSchema = z.object({
  name: z.string().min(2, 'O nome deve ter pelo menos 2 caracteres.').optional(),
  bio: z.string().max(200, 'A bio não pode exceder 200 caracteres.').optional(),
  age: z.coerce.number().min(18, "Você deve ter pelo menos 18 anos.").optional(),
  gender: z.string().optional(),
  interestedIn: z.string().optional(),
  datingUsername: z.string().min(3, "O nome de usuário de paquera deve ter pelo menos 3 caracteres.").optional(),
  datingBio: z.string().min(20, 'Sua bio de paquera deve ter pelo menos 20 caracteres.').max(500, "Sua bio de paquera não pode exceder 500 caracteres.").optional(),
  relationshipStatus: z.string().optional(),
  interests: z.array(z.string()).optional(),
  photos: z.array(z.string().url()).optional(),
  services: z.array(z.string()).optional(),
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

  const interests = formData.getAll('interests').map(String);
  const photos = formData.getAll('photos').map(String);
  const services = formData.getAll('services').map(String);
  
  const parsed = UpdateProfileSchema.safeParse({
    name: formData.get('name') || undefined,
    bio: formData.get('bio') || undefined,
    age: formData.get('age') || undefined,
    gender: formData.get('gender') || undefined,
    interestedIn: formData.get('interestedIn') || undefined,
    datingUsername: formData.get('datingUsername') || undefined,
    datingBio: formData.get('datingBio') || undefined,
    relationshipStatus: formData.get('relationshipStatus') || undefined,
    interests: interests.length > 0 ? interests : undefined,
    photos: photos.length > 0 ? photos : undefined,
    services: services.length > 0 ? services : undefined,
  });

  if (!parsed.success) {
    return { error: parsed.error.errors[0].message };
  }

  try {
    const userRef = db.collection('users').doc(user.uid);
    
    const dataToUpdate: Record<string, any> = {};
    for (const [key, value] of Object.entries(parsed.data)) {
        if (value !== undefined) {
            dataToUpdate[key] = value;
        }
    }

    // If dating bio and status are being set, trigger AI profile generation
    if (dataToUpdate.datingBio && dataToUpdate.relationshipStatus) {
        try {
            console.log("Generating psychological profile...");
            const psychologicalProfile = await inferPsychologicalProfileFlow({
                bio: dataToUpdate.datingBio,
                relationshipStatus: dataToUpdate.relationshipStatus
            });
            dataToUpdate.psychologicalProfile = psychologicalProfile;
            console.log("Psychological profile generated.");
        } catch (aiError) {
            await logError(aiError as Error, { flow: 'updateUserProfile.inferPsychologicalProfile', userId: user.uid });
        }
    }

    // If services are being updated, also update the 'mainService' field.
    if(dataToUpdate.services && dataToUpdate.services.length > 0) {
        dataToUpdate.mainService = dataToUpdate.services[0];
    }


    if (Object.keys(dataToUpdate).length > 0) {
        await userRef.set(dataToUpdate, { merge: true });
    }

    revalidatePath('/[lang]/profile');
    revalidatePath('/[lang]/dating/onboarding');
    return { success: true };
  } catch (error) {
    await logError(error as Error, { flow: 'updateUserProfile', userId: user.uid });
    return { error: 'Falha ao atualizar o perfil.' };
  }
}

/**
 * Fetches all users from Firebase Authentication.
 * This is an admin-only operation.
 * @returns A list of all user records.
 */
export async function getAllUsers() {
    // In a real app, you would add a check here to ensure the caller is an admin.
    try {
        const userRecords = await auth.listUsers();
        
        const users = await Promise.all(userRecords.users.map(async (user) => {
             const profile = await getUserProfile(user.uid);
             return {
                uid: user.uid,
                email: user.email,
                displayName: profile?.name || user.displayName || 'N/A',
                photoURL: user.photoURL,
                disabled: user.disabled,
                emailVerified: user.emailVerified,
                creationTime: new Date(user.metadata.creationTime).toLocaleDateString(),
                lastSignInTime: new Date(user.metadata.lastSignInTime).toLocaleDateString(),
                subscriptionTier: profile?.subscriptionTier || 'free',
            }
        }));

        return { data: users };
    } catch (error) {
        await logError(error as Error, { flow: 'getAllUsers' });
        return { error: "Failed to fetch user list." };
    }
}


/**
 * Fetches notifications for the currently authenticated user.
 */
export async function getNotificationsForUser() {
  const user = await getAuthenticatedUser();
  if (!user) {
    return { error: 'User not authenticated.', data: [] };
  }

  try {
    const notificationsSnapshot = await db
      .collection('notifications')
      .where('participants', 'array-contains', user.uid)
      .orderBy('timestamp', 'desc')
      .limit(30)
      .get();
      
    if (notificationsSnapshot.empty) {
        return { data: [] };
    }

    const notifications = notificationsSnapshot.docs.map(doc => {
      const data = doc.data();
      return {
        id: doc.id,
        ...data,
        timestamp: data.timestamp.toDate().toISOString(),
      };
    });

    return { data: notifications };
  } catch (error) {
    await logError(error as Error, { flow: 'getNotificationsForUser', userId: user.uid });
    return { error: 'Failed to fetch notifications.', data: [] };
  }
}

/**
 * Checks if a display name is already in use.
 * @param name The display name to check.
 */
export async function checkDisplayNameExists(name: string) {
  try {
    const snapshot = await db.collection('users').where('name', '==', name).limit(1).get();
    return { exists: !snapshot.empty };
  } catch (error) {
    await logError(error as Error, { flow: 'checkDisplayNameExists', name });
    return { exists: false, error: 'Failed to check display name.' };
  }
}

/**
 * Checks if an email is already registered with Firebase Auth.
 * @param email The email to check.
 */
export async function checkEmailExists(email: string) {
  try {
    await auth.getUserByEmail(email);
    return { exists: true };
  } catch (error: any) {
    if (error.code === 'auth/user-not-found') {
      return { exists: false };
    }
    await logError(error, { flow: 'checkEmailExists', email });
    return { exists: false, error: 'Failed to check email.' };
  }
}

/**
 * Creates a user profile document in Firestore.
 * @param uid The user's unique ID from Firebase Auth.
 * @param data The initial data for the user's profile.
 */
export async function createUserProfile(uid: string, data: { name: string; email: string }) {
    if (!uid || !data.name || !data.email) {
        return { error: 'User ID, name, and email are required.' };
    }
    try {
        const userRef = db.collection('users').doc(uid);
        await userRef.set({
            ...data,
            createdAt: new Date(),
            roles: ['user'], // Assign default role
            subscriptionTier: 'free',
        }, { merge: true });
        return { success: true };
    } catch (error) {
        await logError(error as Error, { flow: 'createUserProfile', uid });
        return { error: 'Failed to create user profile.' };
    }
}


/**
 * Saves a user's answers to a quiz.
 * @param answers A map of question IDs to selected option IDs.
 */
export async function saveQuizAnswers(answers: Record<string, string>) {
  const user = await getAuthenticatedUser();
  if (!user) {
    return { error: 'Usuário não autenticado.' };
  }

  if (!answers || Object.keys(answers).length === 0) {
    return { error: 'Nenhuma resposta fornecida.' };
  }

  try {
    const userRef = db.collection('users').doc(user.uid);
    // We merge the new answers with any existing answers.
    // The keys are question IDs, so submitting a new answer to an old question will overwrite it.
    await userRef.set({
      quizAnswers: answers
    }, { merge: true });

    revalidatePath(`/[lang]/dating/quizzes`);
    return { success: true };
  } catch (error) {
    await logError(error as Error, { flow: 'saveQuizAnswers', userId: user.uid });
    return { error: 'Falha ao salvar as respostas.' };
  }
}
