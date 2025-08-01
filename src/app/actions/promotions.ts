
"use server";

import 'dotenv/config';
import admin from 'firebase-admin';
import { getApps } from 'firebase-admin/app';
import { getAuthenticatedUser } from '@/lib/get-authenticated-user';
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
import { getUserProfile } from "./users";
import { generateVideo } from '@/ai/flows/generate-video';

const PromotionSchema = z.object({
  productId: z.string().min(1, "Por favor, selecione um produto."),
  dailyBudget: z.coerce.number().positive("O orçamento diário deve ser positivo."),
  startDate: z.coerce.date({ required_error: "A data de início é obrigatória." }),
  endDate: z.coerce.date({ required_error: "A data de término é obrigatória." }),
  targetingCategory: z.string().optional(),
}).refine(data => data.endDate > data.startDate, {
  message: "A data de término deve ser posterior à data de início.",
  path: ["endDate"],
});

export async function createPromotion(formData: FormData) {
  const data = {
    productId: formData.get("productId"),
    dailyBudget: formData.get("dailyBudget"),
    startDate: new Date(formData.get("startDate") as string),
    endDate: new Date(formData.get("endDate") as string),
    targetingCategory: formData.get("targetingCategory") || undefined,
  }

  const parsed = PromotionSchema.safeParse(data);

  if (!parsed.success) {
    return { error: parsed.error.errors[0].message };
  }

  try {
    const docRef = await db.collection("promotions").add({
      ...parsed.data,
      sellerId: "Artesanato da Ilha", 
      status: "active",
      createdAt: new Date(),
      impressions: 0,
      clicks: 0,
      videoUrl: null, // Add videoUrl field
    });
    
    // Trigger video generation asynchronously. Do not block the UI.
    generateVideo({ productId: parsed.data.productId }).then(async (result) => {
        await docRef.update({ videoUrl: result.videoUrl });
        console.log(`Video generated and updated for promotion ${docRef.id}`);
    }).catch(error => {
        console.error(`Video generation failed for promotion ${docRef.id}:`, error);
        logError(error, { flow: 'createPromotion.generateVideo', promotionId: docRef.id });
    });


    revalidatePath("/[lang]/seller/promotions");
    revalidatePath("/[lang]/market");
    revalidatePath("/[lang]/journalism");
    revalidatePath("/[lang]/community");
    return { id: docRef.id };
  } catch (error) {
    await logError(error as Error, { flow: 'createPromotion', data: parsed.data });
    return { error: "Falha ao criar promoção." };
  }
}

export async function getPromotions() {
    const user = await getAuthenticatedUser();
    const userProfile = user ? await getUserProfile(user.uid) : null;
    const userInterests = userProfile?.interests || [];

    try {
        let promotionsSnapshot;
        
        // 1. Try to get targeted promotions first
        if (userInterests.length > 0) {
            promotionsSnapshot = await db.collection("promotions")
                .where("status", "==", "active")
                .where("targetingCategory", "in", userInterests)
                // Add date filtering in a real app
                .orderBy("createdAt", "desc")
                .get();
        }

        // 2. If no targeted promotions found, get generic promotions
        if (!promotionsSnapshot || promotionsSnapshot.empty) {
             promotionsSnapshot = await db.collection("promotions")
                .where("status", "==", "active")
                .where("targetingCategory", "==", null) // Get promotions without specific targeting
                .orderBy("createdAt", "desc")
                .get();
        }

        // 3. Fallback to any active promotion if still nothing
         if (promotionsSnapshot.empty) {
             promotionsSnapshot = await db.collection("promotions")
                .where("status", "==", "active")
                .orderBy("createdAt", "desc")
                .limit(5) // Limit to avoid showing too many
                .get();
        }
            
        if (promotionsSnapshot.empty) {
            return [];
        }

        const promotionUpdates: Promise<any>[] = [];

        const promotions = await Promise.all(promotionsSnapshot.docs.map(async (promoDoc) => {
            const promoData = promoDoc.data();
            const productDoc = await db.collection("products").doc(promoData.productId).get();
            
            const productData = productDoc.exists ? productDoc.data() : null;

            const promoRef = db.collection("promotions").doc(promoDoc.id);
            promotionUpdates.push(promoRef.update({ impressions: FieldValue.increment(1) }));
            
            const ctr = (promoData.impressions > 0) ? (promoData.clicks / (promoData.impressions + 1)) * 100 : 0;

            return {
                id: promoDoc.id,
                ...promoData,
                productName: productData?.name || "Produto não encontrado",
                productImageUrl: productData?.imageUrl || null,
                productSeller: productData?.seller || "Vendedor não encontrado",
                ctr: ctr.toFixed(2) + '%',
            };
        }));
        
        await Promise.all(promotionUpdates);
        return promotions;

    } catch (error) {
        await logError(error as Error, { flow: 'getPromotions', userId: user?.uid });
        return [];
    }
}

export async function trackClick(promotionId: string) {
    if (!promotionId) return;
    try {
        const promoRef = db.collection("promotions").doc(promotionId);
        await promoRef.update({ clicks: FieldValue.increment(1) });
    } catch (error) {
        await logError(error as Error, { flow: 'trackClick', promotionId });
    }
}
