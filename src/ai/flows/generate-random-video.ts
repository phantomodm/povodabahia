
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


// A list of creative, culturally-rich prompts with associated location data
const VIDEO_PROMPTS = [
    { prompt: "A drone shot of Pelourinho's colorful colonial buildings on a sunny day.", locationName: "Pelourinho", geohash: "7h1q8p" },
    { prompt: "A close-up of a Baiana de Acarajé, smiling while preparing acarajé in her traditional white dress.", locationName: "Rio Vermelho", geohash: "7h1q8g" },
    { prompt: "A dynamic capoeira circle (roda) at Farol da Barra during sunset, with silhouettes and athletic movements.", locationName: "Farol da Barra", geohash: "7h1q8c" },
    { prompt: "People dancing samba de roda enthusiastically at a street party in the Santo Antônio Além do Carmo neighborhood.", locationName: "Santo Antônio Além do Carmo", geohash: "7h1q8p" },
    { prompt: "A beautiful, tranquil shot of Itapuã beach with calm waves and traditional fishing boats.", locationName: "Itapuã", geohash: "7h1qb3" },
    { prompt: "A musician passionately playing the berimbau, with the Elevador Lacerda in the background.", locationName: "Cidade Baixa", geohash: "7h1q8f" },
    { prompt: "A vibrant street scene from the Mercado Modelo, showing local crafts and people.", locationName: "Mercado Modelo", geohash: "7h1q8f" },
    { prompt: "A tracking shot following a group of Olodum drummers marching and playing through the streets of Pelourinho.", locationName: "Pelourinho", geohash: "7h1q8p" },
    { prompt: "People enjoying a beautiful day at Porto da Barra beach, swimming and relaxing.", locationName: "Porto da Barra", geohash: "7h1q8c" },
    { prompt: "A time-lapse of the Lacerda Elevator, showing the movement between the upper and lower city.", locationName: "Praça Cairu", geohash: "7h1q8f" }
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
    // 1. Select a random prompt object
    const promptData = VIDEO_PROMPTS[Math.floor(Math.random() * VIDEO_PROMPTS.length)];
    const { prompt, locationName, geohash } = promptData;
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

    // 5. Save the video to the 'videos' collection in Firestore with location data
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
