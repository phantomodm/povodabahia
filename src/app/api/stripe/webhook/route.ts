

import 'dotenv/config';
import admin from 'firebase-admin';
import { getApps } from 'firebase-admin/app';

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


import { NextRequest, NextResponse } from 'next/server';
import Stripe from 'stripe';
import { headers } from 'next/headers';

if (!process.env.STRIPE_SECRET_KEY) {
  throw new Error('STRIPE_SECRET_KEY is not set in the environment variables');
}
if (!process.env.STRIPE_WEBHOOK_SECRET) {
    throw new Error('STRIPE_WEBHOOK_SECRET is not set in the environment variables');
}

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

export async function POST(req: NextRequest) {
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
 * Updates the user's subscription tier in Firestore based on their Stripe subscription status.
 * @param subscription The Stripe subscription object.
 * @param newTier The new tier to set for the user ('premium' or 'free').
 */
async function handleSubscriptionChange(subscription: Stripe.Subscription, newTier: 'premium' | 'free') {
    const customerId = subscription.customer as string;
    const customer = await stripe.customers.retrieve(customerId) as Stripe.Customer;
    const firebaseUID = customer.metadata.firebaseUID;

    if (firebaseUID) {
        try {
            const userRef = db.collection('users').doc(firebaseUID);
            await userRef.set({
                subscriptionTier: newTier,
                stripeSubscriptionId: subscription.id,
                stripeCustomerId: customerId,
                stripeSubscriptionStatus: subscription.status,
            }, { merge: true });
            console.log(`Successfully updated subscription for user ${firebaseUID} to ${newTier}.`);
        } catch (error) {
            console.error(`Failed to update user subscription status in Firestore for user ${firebaseUID}:`, error);
        }
    } else {
        console.error(`No firebaseUID found in metadata for customer ${customerId}.`);
    }
}
