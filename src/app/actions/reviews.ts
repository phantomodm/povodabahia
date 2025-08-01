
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


import { revalidatePath } from "next/cache";
import { z } from "zod";
import { FieldValue } from "firebase-admin/firestore";
import { getAuthenticatedUser } from "@/lib/get-authenticated-user";

const ReviewSchema = z.object({
  productId: z.string().min(1),
  rating: z.coerce.number().min(1).max(5),
  comment: z.string().min(10, "O comentário deve ter pelo menos 10 caracteres.").optional(),
});

export async function createReview(formData: FormData) {
  const user = await getAuthenticatedUser();
  if (!user) {
    return { error: "Você precisa estar logado para avaliar." };
  }

  const parsed = ReviewSchema.safeParse({
    productId: formData.get("productId"),
    rating: formData.get("rating"),
    comment: formData.get("comment"),
  });

  if (!parsed.success) {
    return { error: parsed.error.errors[0].message };
  }
  
  const { productId, rating, comment } = parsed.data;

  try {
    const productRef = db.collection("products").doc(productId);
    const reviewRef = productRef.collection("reviews").doc(user.uid); // Use user UID as review ID to prevent multiple reviews

    await db.runTransaction(async (transaction) => {
      const productDoc = await transaction.get(productRef);
      if (!productDoc.exists) {
        throw new Error("Produto não encontrado!");
      }
      
      const reviewDoc = await transaction.get(reviewRef);
      if (reviewDoc.exists) {
        // In a real app, you might want to allow review updates. For now, we prevent it.
        throw new Error("Você já avaliou este produto.");
      }

      // 1. Add the new review
      transaction.set(reviewRef, {
        authorId: user.uid,
        authorName: user.name || "Usuário Anônimo",
        authorAvatar: user.picture || `https://i.pravatar.cc/150?u=${user.uid}`,
        rating,
        comment,
        createdAt: FieldValue.serverTimestamp(),
      });

      // 2. Update the product's aggregate rating
      const productData = productDoc.data()!;
      const newRatingCount = (productData.ratingCount || 0) + 1;
      const newAverageRating = 
        ((productData.averageRating || 0) * (productData.ratingCount || 0) + rating) / newRatingCount;

      transaction.update(productRef, {
        ratingCount: newRatingCount,
        averageRating: newAverageRating,
      });
    });

    revalidatePath(`/[lang]/market/${productId}`);
    revalidatePath(`/[lang]/market`);
    
    return { success: true };

  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : "Falha ao enviar avaliação.";
    await logError(error as Error, {
        flow: 'createReview',
        productId,
        userId: user.uid,
    });
    return { error: errorMessage };
  }
}
