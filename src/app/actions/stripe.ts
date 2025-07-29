
'use server';

import Stripe from 'stripe';
import { CartItem } from '@/hooks/use-cart';

if (!process.env.STRIPE_SECRET_KEY) {
  throw new Error('STRIPE_SECRET_KEY is not set in the environment variables');
}

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

export async function createPaymentIntent(items: CartItem[]) {
  try {
    const amount = items.reduce((sum, item) => sum + item.price * item.quantity, 0);

    // Stripe expects amount in the smallest currency unit (e.g., cents for USD/BRL)
    const amountInCents = Math.round(amount * 100);

    if (amountInCents <= 0) {
        return { error: 'Invalid amount for payment.' };
    }
    
    // You can create a customer here or retrieve an existing one
    // to associate the payment with a user account.
    // For simplicity, we'll create a new customer for each transaction.
    const customer = await stripe.customers.create();

    const paymentIntent = await stripe.paymentIntents.create({
      amount: amountInCents,
      currency: 'brl',
      customer: customer.id,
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
