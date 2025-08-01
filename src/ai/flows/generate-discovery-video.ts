
'use server';
/**
 * @fileOverview An AI flow to discover a tourist location in a given city and generate a video for it.
 * This is designed to be run as a scheduled job or on-demand to populate a content library.
 *
 * - generateDiscoveryVideo - The main function to trigger the video generation.
 */

import 'dotenv/config';
import { ai } from '@/ai/genkit';
import { z } from 'genkit';
import admin from 'firebase-admin';
import { getApps } from 'firebase-admin/app';
import { discoverLocationTool } from '../tools/discovery';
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

const GenerateDiscoveryVideoInputSchema = z.object({
    city: z.string().describe("The city to generate a discovery video for, e.g., 'Ilhéus, Bahia, Brazil'"),
});
export type GenerateDiscoveryVideoInput = z.infer<typeof GenerateDiscoveryVideoInputSchema>;


export async function generateDiscoveryVideo(input: GenerateDiscoveryVideoInput): Promise<{ videoId: string, locationName: string }> {
  return generateDiscoveryVideoFlow(input);
}

const videoPromptGenerator = ai.definePrompt({
    name: 'videoPromptGenerator',
    tools: [discoverLocationTool],
    input: { schema: GenerateDiscoveryVideoInputSchema },
    output: {
        schema: z.object({
            prompt: z.string(),
            locationName: z.string(),
            geohash: z.string(),
        })
    },
    prompt: `You are a creative director for a travel app.
    1. First, use the discoverLocationTool to find a famous, visually interesting tourist location in the specified city: {{{city}}}.
    2. Then, create a short, visually descriptive text-to-image prompt to generate a cinematic video of that location. The prompt should be in English and capture a vibrant, Brazilian style. For example: "A cinematic, high-definition video of tourists looking at the historic architecture of Pelourinho."
    `,
});


const generateDiscoveryVideoFlow = ai.defineFlow(
  {
    name: 'generateDiscoveryVideoFlow',
    inputSchema: GenerateDiscoveryVideoInputSchema,
    outputSchema: z.object({ videoId: z.string(), locationName: z.string() }),
  },
  async (input) => {
    try {
        // 1. Use the tool-enabled prompt to get a location and a video prompt
        const { output } = await videoPromptGenerator(input);
        if (!output) {
            throw new Error('Could not generate a video prompt.');
        }
        const { prompt, locationName, geohash } = output;
        console.log(`AI chose to generate a video for "${locationName}" with prompt: "${prompt}"`);

        // 2. Generate video using Veo
        let { operation } = await ai.generate({
            model: 'googleai/veo-2.0-generate-001',
            prompt: prompt,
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
            city: input.city,
            createdAt: new Date(),
        });
        
        console.log(`Successfully generated and saved video ${docRef.id} for location ${locationName}`);

        return {
          videoId: docRef.id,
          locationName: locationName,
        };
    } catch (error) {
        await logError(error as Error, { flow: 'generateDiscoveryVideoFlow', input });
        throw error;
    }
  }
);
