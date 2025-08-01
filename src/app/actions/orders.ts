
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


import { getAuthenticatedUser } from '@/lib/get-authenticated-user';
import { CartItem } from '@/hooks/use-cart';
import { FieldValue } from 'firebase-admin/firestore';
import { revalidatePath } from 'next/cache';

/**
 * Creates an order in Firestore after a successful payment.
 * @param items The items that were in the cart.
 * @param paymentIntentId The ID from the successful Stripe Payment Intent.
 * @param totalAmount The total amount paid.
 */
export async function createOrder(
  items: CartItem[],
  paymentIntentId: string,
  totalAmount: number
) {
  const user = await getAuthenticatedUser();
  if (!user) {
    return { error: 'User not authenticated.' };
  }

  if (!items || items.length === 0) {
    return { error: 'No items in the order.' };
  }

  try {
    const orderData = {
      userId: user.uid,
      items: items.map(item => ({
          productId: item.productId,
          name: item.name,
          price: item.price,
          quantity: item.quantity,
          imageUrl: item.imageUrl,
          variant: item.variant,
      })),
      totalAmount,
      paymentIntentId,
      status: 'completed',
      createdAt: FieldValue.serverTimestamp(),
      shippingAddress: { // Placeholder address
        street: 'Rua das Flores, 123',
        city: 'Salvador',
        state: 'BA',
        postalCode: '40020-000'
      }
    };

    await db.collection('orders').add(orderData);

    revalidatePath('/[lang]/profile/orders');

    return { success: true };
  } catch (error) {
    await logError(error as Error, {
        flow: 'createOrder',
        userId: user.uid,
        paymentIntentId,
    });
    return { error: 'Failed to save order.' };
  }
}

/**
 * Fetches all orders for the currently authenticated user.
 * @returns A list of the user's orders.
 */
export async function getOrdersForUser() {
    const user = await getAuthenticatedUser();
    if (!user) {
        return { error: 'User not authenticated.', data: [] };
    }

    try {
        const ordersSnapshot = await db.collection('orders')
            .where('userId', '==', user.uid)
            .orderBy('createdAt', 'desc')
            .get();

        if (ordersSnapshot.empty) {
            return { data: [] };
        }

        const orders = ordersSnapshot.docs.map(doc => {
            const data = doc.data();
            return {
                id: doc.id,
                ...data,
                // Convert timestamp to a serializable format (ISO string)
                createdAt: data.createdAt.toDate().toISOString(),
            }
        });

        return { data: orders };

    } catch (error) {
        await logError(error as Error, {
            flow: 'getOrdersForUser',
            userId: user.uid,
        });
        return { error: 'Failed to fetch orders.', data: [] };
    }
}
