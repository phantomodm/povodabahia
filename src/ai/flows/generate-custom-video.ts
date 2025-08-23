
'use server';
/**
 * @fileOverview An AI flow to generate a short video from a text prompt.
 *
 * - generateCustomVideo - The main function to trigger the video generation.
 * - GenerateCustomVideoInput - The input type for the function.
 * - GenerateCustomVideoOutput - The return type for the function.
 */

import 'dotenv/config';
import { ai } from '@/ai/genkit';
import { z } from 'genkit';
import { logError } from '@/app/actions/logging';
import { default as fetch } from 'node-fetch';


const GenerateCustomVideoInputSchema = z.object({
  prompt: z.string().describe('The text prompt to generate a video from.'),
});
export type GenerateCustomVideoInput = z.infer<typeof GenerateCustomVideoInputSchema>;

const GenerateCustomVideoOutputSchema = z.object({
  videoUrl: z.string().url().describe('The data URI of the generated video.'),
});
export type GenerateCustomVideoOutput = z.infer<typeof GenerateCustomVideoOutputSchema>;


export async function generateCustomVideo(input: GenerateCustomVideoInput): Promise<GenerateCustomVideoOutput> {
  return generateCustomVideoFlow(input);
}


const generateCustomVideoFlow = ai.defineFlow(
  {
    name: 'generateCustomVideoFlow',
    inputSchema: GenerateCustomVideoInputSchema,
    outputSchema: GenerateCustomVideoOutputSchema,
  },
  async ({ prompt }) => {
    try {
        const fullPrompt = `Create a short, elegant, and appealing 5-second video. The scene should be photorealistic and represent Brazilian culture.
        Prompt: "${prompt}"`;
        
        let { operation } = await ai.generate({
            model: 'googleai/veo-2.0-generate-001',
            prompt: fullPrompt,
            config: {
                durationSeconds: 5,
                aspectRatio: '16:9',
            },
        });

        if (!operation) {
            throw new Error('Expected the model to return an operation for video generation.');
        }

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
        
        const response = await fetch(videoPart.media.url, {
          headers: { 'x-goog-api-key': process.env.GEMINI_API_KEY! },
        });
        if (!response.ok || !response.body) {
            throw new Error(`Failed to download video from generated URL. Status: ${response.status}`);
        }

        const videoBuffer = Buffer.from(await response.arrayBuffer());
        const videoBase64 = videoBuffer.toString('base64');
        
        return {
          videoUrl: `data:video/mp4;base64,${videoBase64}`,
        };
    } catch (error) {
        await logError(error as Error, { flow: 'generateCustomVideoFlow', prompt });
        throw error;
    }
  }
);
