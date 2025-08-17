
"use server";

import { db } from '@/lib/firebase-admin';
import { logError } from './logging';
import { getAuthenticatedUser } from '@/lib/get-authenticated-user';
import { CartItem } from '@/hooks/use-cart.tsx';
import { FieldValue } from 'firebase-admin/firestore';
import { revalidatePath } from 'next/cache';
import { getUserProfile } from './users';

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
      userName: user.name || user.email, // Denormalize user name for seller view
      items: items.map(item => ({
          productId: item.productId,
          name: item.name,
          price: item.price,
          quantity: item.quantity,
          imageUrl: item.imageUrl,
          variant: item.variant,
          sellerId: item.sellerId || "unknown_seller" // Store the seller ID for each item
      })),
      totalAmount,
      paymentIntentId,
      status: 'pending', // Change status to pending, not completed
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
    revalidatePath('/[lang]/seller/orders');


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


/**
 * Fetches all orders for the currently authenticated seller.
 * It does this by finding all orders that contain at least one item sold by the seller.
 * @returns A list of the seller's orders.
 */
export async function getOrdersForSeller() {
    const seller = await getAuthenticatedUser();
    if (!seller) {
        return { error: 'Seller not authenticated.', data: [] };
    }
    
    const sellerId = seller.uid;

    try {
        const ordersSnapshot = await db.collection('orders')
            .where('items', 'array-contains-any', [{ sellerId: sellerId }]) // This is a limitation, we need to check sub-fields. Firestore doesn't support this directly.
            .orderBy('createdAt', 'desc')
            .get();

        const allOrders = await db.collection('orders').orderBy('createdAt', 'desc').get();

        const sellerOrders = allOrders.docs
            .map(doc => ({ id: doc.id, ...doc.data() }))
            .filter(order => order.items.some((item: any) => item.sellerId === sellerId));


        if (sellerOrders.length === 0) {
            return { data: [] };
        }
        
        const ordersData = sellerOrders.map(order => {
             return {
                id: order.id,
                ...order,
                // Convert timestamp to a serializable format (ISO string)
                createdAt: order.createdAt.toDate().toISOString(),
            }
        })

        return { data: ordersData };

    } catch (error) {
        await logError(error as Error, {
            flow: 'getOrdersForSeller',
            sellerId: sellerId,
        });
        return { error: 'Failed to fetch orders.', data: [] };
    }
}
