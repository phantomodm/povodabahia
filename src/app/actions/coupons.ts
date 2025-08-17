
"use server";

import { db } from '@/lib/firebase-admin';
import { getAuthenticatedUser } from '@/lib/get-authenticated-user';
import { logError } from './logging';
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { FieldValue } from "firebase-admin/firestore";

const CouponSchema = z.object({
  code: z.string().min(3, "O código deve ter pelo menos 3 caracteres.").max(20, "O código não pode ter mais de 20 caracteres.").toUpperCase(),
  discountType: z.enum(['percentage', 'fixed_amount']),
  discountValue: z.coerce.number().positive("O valor do desconto deve ser positivo."),
  expiresAt: z.coerce.date().optional(),
  minSpend: z.coerce.number().min(0).optional(),
  applicableCategory: z.string().optional(),
  usageLimit: z.coerce.number().min(0).optional(), // New field
}).refine(data => {
    if (data.discountType === 'percentage' && (data.discountValue <= 0 || data.discountValue > 100)) {
        return false;
    }
    return true;
}, {
    message: "A porcentagem de desconto deve ser entre 1 e 100.",
    path: ["discountValue"],
});

export async function createCoupon(formData: FormData) {
  const user = await getAuthenticatedUser();
  if (!user) {
    return { error: "Usuário não autenticado." };
  }

  const data = {
    code: formData.get("code"),
    discountType: formData.get("discountType"),
    discountValue: formData.get("discountValue"),
    expiresAt: formData.get("expiresAt") ? new Date(formData.get("expiresAt") as string) : undefined,
    minSpend: formData.get("minSpend") ? Number(formData.get("minSpend")) : undefined,
    applicableCategory: formData.get("applicableCategory") || undefined,
    usageLimit: formData.get("usageLimit") ? Number(formData.get("usageLimit")) : undefined,
  };
  
  const parsed = CouponSchema.safeParse(data);

  if (!parsed.success) {
    return { error: parsed.error.errors[0].message };
  }

  try {
    // Check if coupon code already exists for this seller
    const existingCoupon = await db.collection('coupons')
      .where('sellerId', '==', user.uid)
      .where('code', '==', parsed.data.code)
      .limit(1).get();

    if (!existingCoupon.empty) {
      return { error: 'Este código de cupom já está em uso.' };
    }

    await db.collection("coupons").add({
      ...parsed.data,
      sellerId: user.uid,
      active: true,
      usageCount: 0,
      createdAt: FieldValue.serverTimestamp(),
    });

    revalidatePath("/[lang]/seller/coupons");
    return { success: true };
  } catch (error) {
    await logError(error as Error, { flow: 'createCoupon', data: parsed.data, userId: user.uid });
    return { error: "Falha ao criar o cupom." };
  }
}

export async function getCouponsForSeller() {
    const user = await getAuthenticatedUser();
    if (!user) {
        return { error: 'Usuário não autenticado.', data: [] };
    }

    try {
        const couponsSnapshot = await db.collection('coupons')
            .where('sellerId', '==', user.uid)
            .orderBy('createdAt', 'desc')
            .get();

        if (couponsSnapshot.empty) {
            return { data: [] };
        }

        const coupons = couponsSnapshot.docs.map(doc => {
            const data = doc.data();
            return {
                id: doc.id,
                ...data,
                createdAt: data.createdAt.toDate().toISOString(),
                expiresAt: data.expiresAt ? data.expiresAt.toDate().toISOString() : null,
            }
        });

        return { data: coupons };

    } catch (error) {
        await logError(error as Error, { flow: 'getCouponsForSeller', userId: user.uid });
        return { error: 'Falha ao buscar os cupons.', data: [] };
    }
}


export async function updateCouponStatus(couponId: string, active: boolean) {
    const user = await getAuthenticatedUser();
    if (!user) {
        return { error: "Usuário não autenticado." };
    }

    try {
        const couponRef = db.collection("coupons").doc(couponId);
        const couponDoc = await couponRef.get();

        if (!couponDoc.exists || couponDoc.data()?.sellerId !== user.uid) {
            return { error: "Cupom não encontrado ou você não tem permissão para alterá-lo." };
        }

        await couponRef.update({ active });
        revalidatePath("/[lang]/seller/coupons");
        return { success: true };
    } catch (error) {
        await logError(error as Error, { flow: 'updateCouponStatus', couponId, active });
        return { error: "Falha ao atualizar o status do cupom." };
    }
}

export async function deleteCoupon(couponId: string) {
    const user = await getAuthenticatedUser();
    if (!user) {
        return { error: "Usuário não autenticado." };
    }

    try {
        const couponRef = db.collection("coupons").doc(couponId);
        const couponDoc = await couponRef.get();

        if (!couponDoc.exists || couponDoc.data()?.sellerId !== user.uid) {
            return { error: "Cupom não encontrado ou você não tem permissão para deletá-lo." };
        }

        await couponRef.delete();
        revalidatePath("/[lang]/seller/coupons");
        return { success: true };
    } catch (error) {
        await logError(error as Error, { flow: 'deleteCoupon', couponId });
        return { error: "Falha ao deletar o cupom." };
    }
}
