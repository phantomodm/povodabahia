

'use server';

import { db } from '@/lib/firebase-admin';
import { getAuthenticatedUser } from '@/lib/get-authenticated-user';
import { logError } from './logging';
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { FieldValue } from "firebase-admin/firestore";
import { getUserProfile } from "./users";
import { generateVideo } from '@/ai/flows/generate-video';
import { remoteConfig as adminRemoteConfig } from '@/lib/firebase-admin';
import Geohash from 'latlon-geohash';
import getHaversineDistance from '@/lib/haversine-distance';

const PromotionSchema = z.object({
  productId: z.string().min(1, "Por favor, selecione um produto."),
  dailyBudget: z.coerce.number().positive("O orçamento diário deve ser positivo."),
  startDate: z.coerce.date({ required_error: "A data de início é obrigatória." }),
  endDate: z.coerce.date({ required_error: "A data de término é obrigatória." }),
  targetingCategory: z.string().optional(),
  targetingScope: z.enum(['local', 'global', 'city']).default('local'),
  targetingCities: z.array(z.string()).optional(),
  paymentIntentId: z.string().optional(),
}).refine(data => data.endDate > data.startDate, {
  message: "A data de término deve ser posterior à data de início.",
  path: ["endDate"],
});

export async function createPromotion(formData: FormData) {
  const user = await getAuthenticatedUser();
  if (!user) {
      return { error: "Usuário não autenticado." };
  }
  
  const targetingCities = formData.getAll('targetingCities').map(String).filter(c => c.trim() !== '');

  const data = {
    productId: formData.get("productId"),
    dailyBudget: formData.get("dailyBudget"),
    startDate: new Date(formData.get("startDate") as string),
    endDate: new Date(formData.get("endDate") as string),
    targetingCategory: formData.get("targetingCategory") || undefined,
    targetingScope: formData.get("targetingScope"),
    targetingCities: targetingCities,
    paymentIntentId: formData.get("paymentIntentId") || undefined,
  }

  const parsed = PromotionSchema.safeParse(data);

  if (!parsed.success) {
    return { error: parsed.error.errors[0].message };
  }

  try {
    const sellerProfile = await getUserProfile(user.uid);

    let videoUrl = null;
    let customImageUrl = null;
    const imageFile = formData.get('image') as File;

    if (imageFile && imageFile.size > 0) {
        // In a real app, upload to a storage bucket and get the URL.
        // For now, we simulate this with a placeholder.
        console.log(`Simulating upload for custom ad image: ${imageFile.name}`);
        customImageUrl = "https://placehold.co/800x600?text=Custom+Ad"; // Placeholder URL
    }

    const docRef = await db.collection("promotions").add({
      ...parsed.data,
      sellerId: user.uid, 
      sellerName: sellerProfile?.name || 'Vendedor Anônimo',
      status: "active",
      createdAt: new Date(),
      impressions: 0,
      clicks: 0,
      videoUrl: null,
      customImageUrl: customImageUrl,
    });
    
    // Trigger video generation only if no custom image was uploaded.
    if (!customImageUrl) {
        generateVideo({ productId: parsed.data.productId }).then(async (result) => {
            if(result.videoUrl) {
                await docRef.update({ videoUrl: result.videoUrl });
                console.log(`Video generated and updated for promotion ${docRef.id}`);
            }
        }).catch(error => {
            console.error(`Video generation failed for promotion ${docRef.id}:`, error);
            logError(error, { flow: 'createPromotion.generateVideo', promotionId: docRef.id });
        });
    }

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

type Coords = {
    latitude: number;
    longitude: number;
}

export async function getPromotions(userCoords?: Coords, userCity?: string) {
    const user = await getAuthenticatedUser();
    const userProfile = user ? await getUserProfile(user.uid) : null;
    const userInterests = userProfile?.interests || [];
    
    const config = await adminRemoteConfig.getTemplate();
    const adRadiusKmParam = config.parameters.ad_serving_radius_km;
    const adRadiusKm = adRadiusKmParam ? Number(adRadiusKmParam.defaultValue?.value || '25') : 25;

    try {
        const promotionsSnapshot = await db.collection("promotions")
            .where("status", "==", "active")
            .orderBy("createdAt", "desc")
            .get();
        
        if (promotionsSnapshot.empty) {
            return [];
        }

        const allPromos = await Promise.all(promotionsSnapshot.docs.map(async (promoDoc) => {
            const promoData = promoDoc.data();
            const productDoc = await db.collection("products").doc(promoData.productId).get();
            if (!productDoc.exists) return null;

            const productData = productDoc.data()!;
            return {
                id: promoDoc.id,
                ...promoData,
                productGeohash: productData.geohash,
                productName: productData.name,
                productImageUrl: productData.imageUrl,
                productSeller: productData.seller,
            };
        }));
        
        let availablePromos = allPromos.filter(Boolean) as (typeof allPromos[0] & {})[];

        availablePromos = availablePromos.filter(promo => {
            switch(promo.targetingScope) {
                case 'global':
                    return true;
                case 'city':
                    // User's city must be in the list of targeted cities (case-insensitive)
                    return userCity && promo.targetingCities?.map((c: string) => c.toLowerCase()).includes(userCity.toLowerCase());
                case 'local':
                default:
                    // Default to local if scope is not set or is 'local'
                    if (!userCoords) return false; // Can't serve local ads without user location
                    if (!promo.productGeohash || typeof promo.productGeohash !== 'string') return false; 
                    try {
                        const adCoords = Geohash.decode(promo.productGeohash);
                        const distance = getHaversineDistance(userCoords, adCoords);
                        return distance <= adRadiusKm;
                    } catch (e) {
                        console.error(`Invalid geohash for promo ${promo.id}`, e);
                        return false;
                    }
            }
        });
        
        const targetedPromos = availablePromos.filter(p => p?.targetingCategory && userInterests.includes(p.targetingCategory));
        const genericPromos = availablePromos.filter(p => !p?.targetingCategory);

        const finalPromos = [...targetedPromos, ...genericPromos];
        
        if (finalPromos.length === 0) return [];
        
        const promotionUpdates: Promise<any>[] = [];
        const processedPromos = finalPromos.map(promo => {
            if (!promo) return null;
            const promoRef = db.collection("promotions").doc(promo.id);
            promotionUpdates.push(promoRef.update({ impressions: FieldValue.increment(1) }));
            const ctr = (promo.impressions > 0) ? (promo.clicks / (promo.impressions + 1)) * 100 : 0;

            return {
                ...promo,
                ctr: ctr.toFixed(2) + '%',
            };
        }).filter(Boolean);

        await Promise.all(promotionUpdates);
        return processedPromos;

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
