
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
    // 1. Fetch prompts from Firestore
    const promptsSnapshot = await db.collection("video_prompts").where("isActive", "==", true).get();
    if (promptsSnapshot.empty) {
        throw new Error("No active video prompts found in the 'video_prompts' collection.");
    }
    const prompts = promptsSnapshot.docs.map(doc => doc.data());
    
    // 2. Select a random prompt object
    const promptData = prompts[Math.floor(Math.random() * prompts.length)];
    const { prompt, locationName, geohash } = promptData;
    console.log(`Generating video for prompt: "${prompt}"`);

    // 3. Generate video using Veo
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

    // 4. Wait for the operation to complete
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
    
    // 5. Download and re-encode video as a data URI
    const response = await fetch(`${videoPart.media.url}&key=${process.env.GEMINI_API_KEY}`);
    if (!response.ok || !response.body) {
        throw new Error(`Failed to download video from generated URL. Status: ${response.status}`);
    }

    const videoBuffer = Buffer.from(await response.arrayBuffer());
    const videoUrl = `data:video/mp4;base64,${videoBuffer.toString('base64')}`;

    // 6. Save the video to the 'videos' collection in Firestore with location data
    const docRef = await db.collection("videos").add({
        videoUrl: videoUrl,
        prompt: prompt,
        locationName: locationName,
        geohash: geohash,
        createdAt: new Date(),
    });
    
    console.log(`Successfully generated and saved video ${docRef.id} for location ${locationName}`);

    return {
      videoId: docRef.id,
      prompt: prompt,
    };
  }
);
