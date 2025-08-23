

'use server';

import 'dotenv/config';
import { db } from '@/lib/firebase-admin';
import { logError } from './logging';
import Stripe from 'stripe';
import { CartItem } from '@/hooks/use-cart.tsx';
import { getAuthenticatedUser } from '@/lib/get-authenticated-user';
import { accessSecret } from '@/lib/secrets';
import { remoteConfig } from '@/lib/firebase-admin';


let stripe: Stripe;

async function getStripe() {
    if (!stripe) {
        const secretKey = await accessSecret(process.env.STRIPE_SECRET_KEY_NAME || 'STRIPE_SECRET_KEY');
        if (!secretKey) {
            throw new Error('STRIPE_SECRET_KEY is not set in secrets.');
        }
        stripe = new Stripe(secretKey);
    }
    return stripe;
}


const APPLICATION_FEE_PERCENTAGE = 10; // 10% platform fee

export async function createPaymentIntent(items: CartItem[]) {
  if (!items || items.length === 0) {
    return { error: 'The cart is empty.' };
  }

  try {
    const stripe = await getStripe();
    const amount = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const amountInCents = Math.round(amount * 100);

    if (amountInCents <= 0) {
        return { error: 'Invalid amount for payment.' };
    }

    // --- Stripe Connect Logic ---
    const sellerStripeAccountId = items[0].sellerStripeAccountId;
    if (!sellerStripeAccountId) {
        return { error: 'Seller account ID is missing for the product.' };
    }
    
    const allItemsFromSameSeller = items.every(item => item.sellerStripeAccountId === sellerStripeAccountId);
    if (!allItemsFromSameSeller) {
        return { error: 'All items in the cart must be from the same seller.' };
    }
    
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
    await logError(error, { flow: 'createPaymentIntent' });
    return {
      error: error.message,
    };
  }
}

export async function createPaymentIntentForService(serviceRequestId: string) {
    const user = await getAuthenticatedUser();
    if (!user) {
        return { error: 'User not authenticated.' };
    }

    try {
        const stripe = await getStripe();
        const requestRef = db.collection('immediate_requests').doc(serviceRequestId);
        const requestDoc = await requestRef.get();

        if (!requestDoc.exists) {
            return { error: 'Service request not found.' };
        }
        const requestData = requestDoc.data()!;

        if (requestData.userId !== user.uid) {
            return { error: 'You are not authorized to pay for this request.' };
        }

        const amountInCents = Math.round(requestData.totalAmount * 100);
        if (amountInCents <= 0) {
            return { error: 'Invalid amount for payment.' };
        }

        const paymentIntent = await stripe.paymentIntents.create({
            amount: amountInCents,
            currency: 'brl',
            metadata: {
                serviceRequestId: serviceRequestId,
                userId: user.uid,
                type: 'immediate_service_fee'
            },
            automatic_payment_methods: {
                enabled: true,
            },
        });

        return {
            clientSecret: paymentIntent.client_secret,
        };

    } catch (error: any) {
        await logError(error, { flow: 'createPaymentIntentForService', serviceRequestId });
        return { error: error.message };
    }
}


export async function createSubscription(planId: string) {
    const user = await getAuthenticatedUser();
    if (!user) {
        return { error: 'User not authenticated.' };
    }

    try {
        const stripe = await getStripe();
        const userRef = db.collection('users').doc(user.uid);
        const userDoc = await userRef.get();
        const userData = userDoc.data();

        let customerId = userData?.stripeCustomerId;

        if (!customerId) {
            const customer = await stripe.customers.create({
                email: user.email,
                name: user.name,
                metadata: {
                    firebaseUID: user.uid,
                },
            });
            customerId = customer.id;
            await userRef.set({ stripeCustomerId: customerId }, { merge: true });
        }

        // In a real app, you would have multiple plan IDs from your Stripe dashboard
        // For this prototype, we'll hardcode one.
        const priceId = 'price_1PRkKxRqyWJ3s2vPl7S68zIn';

        const subscription = await stripe.subscriptions.create({
            customer: customerId,
            items: [{ price: priceId }],
            payment_behavior: 'default_incomplete',
            payment_settings: { save_default_payment_method: 'on_subscription' },
            expand: ['latest_invoice.payment_intent'],
        });

        // @ts-ignore
        const latestInvoice = subscription.latest_invoice;
        // @ts-ignore
        const paymentIntent = latestInvoice.payment_intent;
        
        return {
            subscriptionId: subscription.id,
            clientSecret: paymentIntent.client_secret,
        };
    } catch (error: any) {
        await logError(error, { flow: 'createSubscription', userId: user.uid, planId });
        return { error: error.message };
    }
}

export async function manageSubscription() {
    const user = await getAuthenticatedUser();
    if (!user) {
        return { error: 'User not authenticated.' };
    }

    try {
        const stripe = await getStripe();
        const userDoc = await db.collection('users').doc(user.uid).get();
        const customerId = userDoc.data()?.stripeCustomerId;

        if (!customerId) {
            return { error: 'No customer ID found for user.' };
        }

        const portalSession = await stripe.billingPortal.sessions.create({
            customer: customerId,
            return_url: `${process.env.NEXT_PUBLIC_APP_URL}/`, // Redirect back to the homepage
        });

        return { url: portalSession.url };
    } catch (error: any) {
        await logError(error, { flow: 'manageSubscription', userId: user.uid });
        return { error: error.message };
    }
}

export async function createPaymentIntentForPromotion(
    dailyBudget: number,
    startDate: Date,
    endDate: Date,
    productId: string,
    targetingScope: 'local' | 'global' | 'city',
    targetingCities?: string[]
) {
    const user = await getAuthenticatedUser();
    if (!user) {
        return { error: 'User not authenticated.' };
    }

    try {
        const stripe = await getStripe();
        
        const config = await remoteConfig.getTemplate();
        const globalMultiplier = Number(config.parameters.global_ad_rate_multiplier.defaultValue?.value || '1.5');
        const cityMultiplier = Number(config.parameters.targeted_city_ad_rate_multiplier.defaultValue?.value || '1.2');

        let finalMultiplier = 1.0;
        if (targetingScope === 'global') {
            finalMultiplier = globalMultiplier;
        } else if (targetingScope === 'city') {
            finalMultiplier = cityMultiplier;
        }

        const oneDay = 24 * 60 * 60 * 1000;
        const durationDays = Math.round(Math.abs((endDate.getTime() - startDate.getTime()) / oneDay)) + 1;
        const totalAmount = dailyBudget * durationDays * finalMultiplier;
        const amountInCents = Math.round(totalAmount * 100);
        
        if (amountInCents <= 50) { // Stripe has minimum charge amounts
            return { error: 'O valor total da promoção é muito baixo para ser processado.' };
        }

        const paymentIntent = await stripe.paymentIntents.create({
            amount: amountInCents,
            currency: 'brl',
            metadata: {
                userId: user.uid,
                productId: productId,
                type: 'seller_promotion',
                dailyBudget,
                durationDays,
                targetingScope,
                targetingCities: targetingCities?.join(','),
                multiplier: finalMultiplier
            },
            automatic_payment_methods: {
                enabled: true,
            },
        });

        return {
            clientSecret: paymentIntent.client_secret,
            totalAmount: totalAmount,
        };

    } catch (error: any) {
        await logError(error, { flow: 'createPaymentIntentForPromotion', userId: user.uid, productId });
        return { error: error.message };
    }
}
