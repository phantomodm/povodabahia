

import { db } from '@/lib/firebase-admin';
import { NextRequest, NextResponse } from 'next/server';
import Stripe from 'stripe';
import { headers } from 'next/headers';
import { accessSecret } from '@/lib/secrets';

let stripe: Stripe;
let webhookSecret: string;

async function initializeStripe() {
    if (!stripe) {
        const secretKey = await accessSecret(process.env.STRIPE_SECRET_KEY_NAME || 'STRIPE_SECRET_KEY');
        stripe = new Stripe(secretKey);
    }
    if (!webhookSecret) {
        webhookSecret = await accessSecret(process.env.STRIPE_WEBHOOK_SECRET_NAME || 'STRIPE_WEBHOOK_SECRET');
    }
}

export async function POST(req: NextRequest) {
  try {
    await initializeStripe();
  } catch (error: any) {
    console.error("Stripe initialization failed:", error);
    return NextResponse.json({ error: 'Stripe configuration error.' }, { status: 500 });
  }
  
  const buf = await req.text();
  const sig = headers().get('stripe-signature')!;

  let event: Stripe.Event;

  try {
    event = stripe.webhooks.constructEvent(buf, sig, webhookSecret);
  } catch (err: any) {
    console.error(`Webhook signature verification failed: ${err.message}`);
    return NextResponse.json({ error: `Webhook Error: ${err.message}` }, { status: 400 });
  }

  // Handle the event
  switch (event.type) {
    case 'payment_intent.succeeded':
        const paymentIntent = event.data.object as Stripe.PaymentIntent;
        // Check if this payment is for an immediate service
        if (paymentIntent.metadata.type === 'immediate_service_fee') {
            await handleServicePaymentSuccess(paymentIntent);
        }
        // NOTE: We do not create the promotion here. We create it on the frontend after payment
        // confirmation for a better user experience. The paymentIntentId is saved with the promotion
        // for reconciliation.
        break;

    case 'invoice.paid':
        const invoice = event.data.object as Stripe.Invoice;
        // This event occurs for both new subscriptions and renewals.
        // We use it to grant or continue access to the premium tier.
        if (invoice.subscription && invoice.billing_reason === 'subscription_create' || invoice.billing_reason === 'subscription_cycle') {
            const subscription = await stripe.subscriptions.retrieve(invoice.subscription as string);
            await handleSubscriptionChange(subscription, 'premium');
        }
        break;
    
    case 'customer.subscription.deleted':
        const subscription = event.data.object as Stripe.Subscription;
        // The subscription has ended (e.g., was canceled and the period ended).
        // We downgrade the user to the free tier.
        await handleSubscriptionChange(subscription, 'free');
        break;

    default:
      console.log(`Unhandled event type ${event.type}`);
  }

  return NextResponse.json({ received: true });
}


/**
 * Updates an immediate service request's status to 'paid' after successful payment.
 * @param paymentIntent The successful Stripe Payment Intent object.
 */
async function handleServicePaymentSuccess(paymentIntent: Stripe.PaymentIntent) {
    const serviceRequestId = paymentIntent.metadata.serviceRequestId;
    if (!serviceRequestId) {
        console.error('Service request ID missing from payment intent metadata.');
        return;
    }

    try {
        const requestRef = db.collection('immediate_requests').doc(serviceRequestId);
        await requestRef.update({
            status: 'paid', // Update status to paid, provider can now go to the location
            paymentIntentId: paymentIntent.id
        });
        console.log(`Successfully marked immediate request ${serviceRequestId} as paid.`);
        // Here you would also trigger a notification to the provider.
    } catch (error) {
        console.error(`Failed to update immediate request ${serviceRequestId} status to paid:`, error);
    }
}


/**
 * Updates the user's subscription tier in Firestore based on their Stripe subscription status.
 * @param subscription The Stripe subscription object.
 * @param newTier The new tier to set for the user ('premium' or 'free').
 */
async function handleSubscriptionChange(subscription: Stripe.Subscription, newTier: 'premium' | 'free') {
    const customerId = subscription.customer as string;
    try {
        const customer = await stripe.customers.retrieve(customerId) as Stripe.Customer;
        const firebaseUID = customer.metadata.firebaseUID;

        if (firebaseUID) {
            const userRef = db.collection('users').doc(firebaseUID);
            await userRef.set({
                subscriptionTier: newTier,
                stripeSubscriptionId: subscription.id,
                stripeCustomerId: customerId,
                stripeSubscriptionStatus: subscription.status,
            }, { merge: true });
            console.log(`Successfully updated subscription for user ${firebaseUID} to ${newTier}.`);
        } else {
            console.error(`No firebaseUID found in metadata for customer ${customerId}.`);
        }
    } catch (error) {
         console.error(`Failed to update user subscription status in Firestore for customer ${customerId}:`, error);
    }
}
