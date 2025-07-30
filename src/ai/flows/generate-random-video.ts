
'use server';
/**
 * @fileOverview An AI flow to generate a random video based on a predefined list of prompts.
 * This is designed to be run as a scheduled job to populate a content library.
 *
 * - generateRandomVideo - The main function to trigger the video generation.
 */

import 'dotenv/config';
import { ai } from '@/ai/genkit';
import { z } from 'genkit';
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


// A list of creative, culturally-rich prompts
const VIDEO_PROMPTS = [
    "A drone shot of Pelourinho's colorful colonial buildings on a sunny day.",
    "A close-up of a Baiana de Acarajé, smiling while preparing acarajé in her traditional white dress.",
    "A dynamic capoeira circle (roda) at Farol da Barra during sunset, with silhouettes and athletic movements.",
    "People dancing samba de roda enthusiastically at a street party in Salvador.",
    "A beautiful, tranquil shot of Itapuã beach with calm waves and traditional fishing boats.",
    "A musician passionately playing the berimbau.",
    "A vibrant street scene from the Mercado Modelo, showing local crafts and people.",
    "A tracking shot following a group of Olodum drummers marching and playing through the streets.",
    "People enjoying a beautiful day at Porto da Barra beach, swimming and relaxing.",
    "A time-lapse of the Lacerda Elevator, showing the movement between the upper and lower city."
];

export async function generateRandomVideo(): Promise<{ videoId: string, prompt: string }> {
  return generateRandomVideoFlow();
}

const generateRandomVideoFlow = ai.defineFlow(
  {
    name: 'generateRandomVideoFlow',
    inputSchema: z.void(),
    outputSchema: z.object({ videoId: z.string(), prompt: z.string() }),
  },
  async () => {
    // 1. Select a random prompt
    const prompt = VIDEO_PROMPTS[Math.floor(Math.random() * VIDEO_PROMPTS.length)];
    console.log(`Generating video for prompt: "${prompt}"`);

    // 2. Generate video using Veo
    let { operation } = await ai.generate({
        model: 'googleai/veo-2.0-generate-001',
        prompt: `cinematic, high-definition, Brazilian style: ${prompt}`,
        config: {
            durationSeconds: 5,
            aspectRatio: '9:16', // Vertical for reels/timeline
        },
    });

    if (!operation) {
        throw new Error('Expected the model to return an operation for video generation.');
    }

    // 3. Wait for the operation to complete
    while (!operation.done) {
        await new Promise((resolve) => setTimeout(resolve, 5000)); // Poll every 5 seconds
        operation = await ai.checkOperation(operation);
    }

    if (operation.error) {
        throw new Error(`Failed to generate video: ${operation.error.message}`);
    }

    const videoPart = operation.output?.message?.content.find((p) => !!p.media && p.media.contentType?.startsWith('video/'));
    if (!videoPart?.media?.url) {
        throw new Error('Generated content did not contain a video.');
    }
    
    // 4. Download and re-encode video as a data URI
    const response = await fetch(`${videoPart.media.url}&key=${process.env.GEMINI_API_KEY}`);
    if (!response.ok || !response.body) {
        throw new Error(`Failed to download video from generated URL. Status: ${response.status}`);
    }

    const videoBuffer = Buffer.from(await response.arrayBuffer());
    const videoUrl = `data:video/mp4;base64,${videoBuffer.toString('base64')}`;

    // 5. Save the video to the 'videos' collection in Firestore
    const docRef = await db.collection("videos").add({
        videoUrl: videoUrl,
        prompt: prompt,
        createdAt: new Date(),
    });
    
    console.log(`Successfully generated and saved video ${docRef.id}`);

    return {
      videoId: docRef.id,
      prompt: prompt,
    };
  }
);
