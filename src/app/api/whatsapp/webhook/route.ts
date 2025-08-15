

import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/firebase-admin';
import { acceptImmediateRequest } from '@/app/actions/requests';

const VERIFY_TOKEN = process.env.WHATSAPP_VERIFY_TOKEN;

/**
 * Handles the webhook verification request from Meta/WhatsApp.
 */
export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const mode = searchParams.get('hub.mode');
  const token = searchParams.get('hub.verify_token');
  const challenge = searchParams.get('hub.challenge');

  if (mode === 'subscribe' && token === VERIFY_TOKEN) {
    console.log('WhatsApp Webhook Verified!');
    return new NextResponse(challenge, { status: 200 });
  } else {
    console.error('Failed webhook verification. Make sure WHATSAPP_VERIFY_TOKEN is set correctly.');
    return new NextResponse(null, { status: 403 });
  }
}

/**
 * Handles incoming messages from the WhatsApp Business API.
 */
export async function POST(request: NextRequest) {
  const body = await request.json();

  // Log the entire payload for debugging
  console.log('Received WhatsApp Webhook Payload:', JSON.stringify(body, null, 2));

  // Extract message details
  const message = body.entry?.[0]?.changes?.[0]?.value?.messages?.[0];

  if (message?.type === 'text') {
    const fromNumber = message.from; // e.g., '5571999998888'
    const messageBody = message.text.body.trim(); // e.g., 'ACEITAR request-id-123'
    
    // Command parsing logic
    const parts = messageBody.split(/\s+/);
    const command = parts[0]?.toUpperCase();
    const requestId = parts[1];
    
    if (command === 'ACEITAR' && requestId) {
        console.log(`Command "ACEITAR" received for request ID: ${requestId} from ${fromNumber}`);
        try {
            // Find the provider by their WhatsApp number
            // The number from WhatsApp includes the country code, but your database might not.
            // You may need to normalize these numbers for a reliable match.
            const providerQuery = await db.collection('services').where('whatsappNumber', '==', fromNumber).limit(1).get();

            if (providerQuery.empty) {
                console.warn(`No provider found with WhatsApp number: ${fromNumber}`);
                return NextResponse.json({ status: 'ok', error: 'Provider not found' }, { status: 200 });
            }

            const providerDoc = providerQuery.docs[0];
            const providerId = providerDoc.id;
            
            console.log(`Provider ${providerDoc.data().name} (${providerId}) found. Attempting to accept request.`);

            // Call the existing server action to accept the request
            // This action needs to be modified to be callable from a non-user context or by an admin principal.
            // For now, we assume it can be called. This is a conceptual implementation.
            
            // NOTE: The `acceptImmediateRequest` action is designed to be called by the provider themselves,
            // which sets up an authenticated context. Calling it from a webhook requires refactoring
            // to allow an admin/system principal to perform the action on the provider's behalf.
            // This implementation simulates the successful parsing and intent.
            // A full implementation would require `acceptImmediateRequest` to accept a providerId.
            
            console.log(`[SIMULATION] Would call acceptImmediateRequest for provider ${providerId} and request ${requestId}`);
            
            // Example of what a refactored action call might look like:
            // const result = await acceptImmediateRequestOnBehalfOf(requestId, providerId);
            // if (result.error) {
            //     console.error(`Failed to accept request ${requestId}: ${result.error}`);
            // } else {
            //     console.log(`Successfully accepted request ${requestId} for provider ${providerId}`);
            // }

        } catch (error) {
            console.error(`Error processing ACEITAR command:`, error);
        }
    }
  }

  // Acknowledge receipt of the event
  return NextResponse.json({ status: 'ok' }, { status: 200 });
}

