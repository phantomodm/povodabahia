
'use server';
/**
 * @fileOverview An AI flow to generate a short video ad for a product.
 *
 * ARCHITECTURAL NOTE: This flow is an excellent candidate for a standalone Cloud Function.
 * The video generation process is long-running and should not block user interactions.
 * It could be triggered via an HTTP endpoint or, even better, a Firestore trigger
 * that observes the creation of a new document in a 'video_requests' collection.
 *
 * - generateVideo - The main function to trigger the video generation.
 * - GenerateVideoInput - The input type for the generateVideo function.
 * - GenerateVideoOutput - The return type for the generateVideo function.
 */

import 'dotenv/config';
import { ai } from '@/ai/genkit';
import { z } from 'genkit';
import admin from 'firebase-admin';
import { getApps } from 'firebase-admin/app';
import { logError } from '@/app/actions/logging';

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


const GenerateVideoInputSchema = z.object({
  productId: z.string().describe('The ID of the product to generate a video for.'),
});
export type GenerateVideoInput = z.infer<typeof GenerateVideoInputSchema>;

const GenerateVideoOutputSchema = z.object({
  videoUrl: z.string().url().describe('The data URI of the generated video.'),
});
export type GenerateVideoOutput = z.infer<typeof GenerateVideoOutputSchema>;


export async function generateVideo(input: GenerateVideoInput): Promise<GenerateVideoOutput> {
  return generateVideoFlow(input);
}


const generateVideoFlow = ai.defineFlow(
  {
    name: 'generateVideoFlow',
    inputSchema: GenerateVideoInputSchema,
    outputSchema: GenerateVideoOutputSchema,
  },
  async ({ productId }) => {
    try {
        const productDoc = await db.collection("products").doc(productId).get();
        if (!productDoc.exists) {
            throw new Error(`Product with ID ${productId} not found.`);
        }
        const product = productDoc.data()!;

        if (!product.imageUrl) {
            throw new Error(`Product with ID ${productId} has no image to use as reference.`);
        }
        
        const promptText = `Create a short, elegant, and appealing 5-second video advertisement for a product named "${product.name}". 
        The product description is: "${product.description}". 
        The video should be visually appealing, high-quality, and suitable for an e-commerce platform.
        Use the provided image as a reference for the product's appearance.`;
        
        let { operation } = await ai.generate({
            model: 'googleai/veo-2.0-generate-001',
            prompt: [
                { text: promptText },
                { media: { url: product.imageUrl } }
            ],
            config: {
                durationSeconds: 5,
                aspectRatio: '16:9',
            },
        });

        if (!operation) {
            throw new Error('Expected the model to return an operation for video generation.');
        }

        while (!operation.done) {
            await new Promise((resolve) => setTimeout(resolve, 5000));
            operation = await ai.checkOperation(operation);
        }

        if (operation.error) {
            throw new Error(`Failed to generate video: ${operation.error.message}`);
        }

        const videoPart = operation.output?.message?.content.find((p) => !!p.media && p.media.contentType?.startsWith('video/'));
        if (!videoPart?.media?.url) {
            throw new Error('Generated content did not contain a video.');
        }
        
        const response = await fetch(`${videoPart.media.url}&key=${process.env.GEMINI_API_KEY}`);
        if (!response.ok || !response.body) {
            throw new Error(`Failed to download video from generated URL. Status: ${response.status}`);
        }

        const videoBuffer = Buffer.from(await response.arrayBuffer());
        const videoBase64 = videoBuffer.toString('base64');
        
        return {
          videoUrl: `data:video/mp4;base64,${videoBase64}`,
        };
    } catch(error) {
        await logError(error as Error, { flow: 'generateVideoFlow', productId });
        throw error;
    }
  }
);
