



"use server";

import { db } from "@/lib/firebase-admin";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { FieldValue } from "firebase-admin/firestore";

const PromotionSchema = z.object({
  productId: z.string().min(1, "Por favor, selecione um produto."),
  dailyBudget: z.coerce.number().positive("O orçamento diário deve ser positivo."),
  startDate: z.coerce.date({ required_error: "A data de início é obrigatória." }),
  endDate: z.coerce.date({ required_error: "A data de término é obrigatória." }),
  targetingCategory: z.string().optional(),
  targetingInterests: z.array(z.string()).optional(),
}).refine(data => data.endDate > data.startDate, {
  message: "A data de término deve ser posterior à data de início.",
  path: ["endDate"],
});

export async function createPromotion(formData: FormData) {
  const rawTargetingCategory = formData.get("targetingCategory");
  const rawTargetingInterests = formData.get("targetingInterests") as string | null;
  
  const data = {
    productId: formData.get("productId"),
    dailyBudget: formData.get("dailyBudget"),
    startDate: new Date(formData.get("startDate") as string),
    endDate: new Date(formData.get("endDate") as string),
    targetingCategory: rawTargetingCategory === "all" ? undefined : rawTargetingCategory,
    targetingInterests: rawTargetingInterests ? rawTargetingInterests.split(',') : [],
  }

  const parsed = PromotionSchema.safeParse(data);

  if (!parsed.success) {
    console.error("Validation error:", parsed.error.flatten().fieldErrors);
    return { error: parsed.error.errors[0].message };
  }

  try {
    const docRef = await db.collection("promotions").add({
      ...parsed.data,
      // In a real app, author info would come from the logged-in user
      sellerId: "Artesanato da Ilha", 
      status: "active",
      createdAt: new Date(),
      // Add analytics fields
      impressions: 0,
      clicks: 0,
    });
    revalidatePath("/[lang]/seller/promotions");
    revalidatePath("/[lang]/market");
    revalidatePath("/[lang]/journalism");
    revalidatePath("/[lang]/community");
    return { id: docRef.id };
  } catch (error) {
    console.error("Error creating promotion: ", error);
    return { error: "Falha ao criar promoção." };
  }
}

export async function getPromotions() {
    try {
        const promotionsSnapshot = await db.collection("promotions")
            .where("status", "==", "active")
            // Add a filter for date eventually
            .orderBy("createdAt", "desc")
            .get();
            
        if (promotionsSnapshot.empty) {
            return [];
        }

        const promotionUpdates: Promise<any>[] = [];

        const promotions = await Promise.all(promotionsSnapshot.docs.map(async (promoDoc) => {
            const promoData = promoDoc.data();
            const productDoc = await db.collection("products").doc(promoData.productId).get();
            
            const productData = productDoc.exists ? productDoc.data() : null;

            // Track an impression for each promotion fetched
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
        console.error("Error getting promotions: ", error);
        return [];
    }
}

export async function trackClick(promotionId: string) {
    if (!promotionId) return;
    try {
        const promoRef = db.collection("promotions").doc(promotionId);
        await promoRef.update({ clicks: FieldValue.increment(1) });
    } catch (error) {
        console.error(`Error tracking click for promotion ${promotionId}:`, error);
    }
}
