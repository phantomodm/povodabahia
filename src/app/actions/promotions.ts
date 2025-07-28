
"use server";

import { db } from "@/lib/firebase-admin";
import { revalidatePath } from "next/cache";
import { z } from "zod";

const PromotionSchema = z.object({
  productId: z.string().min(1, "Por favor, selecione um produto."),
  dailyBudget: z.coerce.number().positive("O orçamento diário deve ser positivo."),
  startDate: z.coerce.date({ required_error: "A data de início é obrigatória." }),
  endDate: z.coerce.date({ required_error: "A data de término é obrigatória." }),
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
    });
    revalidatePath("/[lang]/seller/promotions");
    return { id: docRef.id };
  } catch (error) {
    console.error("Error creating promotion: ", error);
    return { error: "Falha ao criar promoção." };
  }
}

export async function getPromotions() {
    try {
        const promotionsSnapshot = await db.collection("promotions").where("status", "==", "active").orderBy("createdAt", "desc").get();
        if (promotionsSnapshot.empty) {
            return [];
        }

        const promotions = await Promise.all(promotionsSnapshot.docs.map(async (promoDoc) => {
            const promoData = promoDoc.data();
            const productDoc = await db.collection("products").doc(promoData.productId).get();
            const productName = productDoc.exists ? productDoc.data()?.name : "Produto não encontrado";
            
            return {
                id: promoDoc.id,
                ...promoData,
                productName: productName,
            };
        }));
        
        return promotions;

    } catch (error) {
        console.error("Error getting promotions: ", error);
        return [];
    }
}
