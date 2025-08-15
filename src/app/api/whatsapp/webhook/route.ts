
import { NextRequest, NextResponse } from 'next/server';

const VERIFY_TOKEN = process.env.WHATSAPP_VERIFY_TOKEN;

/**
 * Handles the webhook verification request from Meta/WhatsApp.
 * To set this up, go to your Meta for Developers dashboard, find your WhatsApp app,
 * and configure the webhook to point to `https://<your-app-url>/api/whatsapp/webhook`.
 * Use the same value for the verify token there as you set in your .env file.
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
    console.error('Failed webhook verification. Make sure WHATSAPP_VERIFY_TOKEN is set correctly in your environment variables and in your Meta for Developers app configuration.');
    return new NextResponse(null, { status: 403 });
  }
}

/**
 * Handles incoming messages and events from the WhatsApp Business API.
 * This is where you would process replies from service providers.
 */
export async function POST(request: NextRequest) {
  const body = await request.json();

  // Log the entire payload to observe the structure of WhatsApp messages.
  console.log('Received WhatsApp Webhook Payload:', JSON.stringify(body, null, 2));

  // In a real application, you would add logic here to process the incoming message.
  // For example, if a provider replies "ACEITAR [job-id]", you could parse this message,
  // extract the job ID, and call your existing `acceptImmediateRequest` server action.
  //
  // const message = body.entry?.[0]?.changes?.[0]?.value?.messages?.[0];
  // if (message?.type === 'text') {
  //   const messageBody = message.text.body;
  //   const fromNumber = message.from;
  //   // TODO: Find provider by `fromNumber`, parse `messageBody`, and trigger app logic.
  // }

  return NextResponse.json({ status: 'ok' }, { status: 200 });
}
