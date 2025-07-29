
'use server';

import Stripe from 'stripe';
import { CartItem } from '@/hooks/use-cart.tsx';

if (!process.env.STRIPE_SECRET_KEY) {
  throw new Error('STRIPE_SECRET_KEY is not set in the environment variables');
}

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

const APPLICATION_FEE_PERCENTAGE = 10; // 10% platform fee

export async function createPaymentIntent(items: CartItem[]) {
  if (!items || items.length === 0) {
    return { error: 'The cart is empty.' };
  }

  try {
    const amount = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const amountInCents = Math.round(amount * 100);

    if (amountInCents <= 0) {
        return { error: 'Invalid amount for payment.' };
    }

    // --- Stripe Connect Logic ---
    // For a marketplace, all items in a single checkout should belong to the same seller.
    const sellerStripeAccountId = items[0].sellerStripeAccountId;
    if (!sellerStripeAccountId) {
        return { error: 'Seller account ID is missing for the product.' };
    }
    
    // Validate that all items are from the same seller
    const allItemsFromSameSeller = items.every(item => item.sellerStripeAccountId === sellerStripeAccountId);
    if (!allItemsFromSameSeller) {
        return { error: 'All items in the cart must be from the same seller.' };
    }
    
    // Calculate the application fee
    const applicationFeeAmount = Math.round(amountInCents * (APPLICATION_FEE_PERCENTAGE / 100));
    // --- End Stripe Connect Logic ---


    const paymentIntent = await stripe.paymentIntents.create({
      amount: amountInCents,
      currency: 'brl',
      application_fee_amount: applicationFeeAmount,
      transfer_data: {
        destination: sellerStripeAccountId,
      },
      automatic_payment_methods: {
        enabled: true,
      },
    });

    return {
      clientSecret: paymentIntent.client_secret,
    };
  } catch (error: any) {
    console.error('Error creating Payment Intent:', error);
    return {
      error: error.message,
    };
  }
}
