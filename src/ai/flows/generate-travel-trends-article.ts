
'use server';

import 'dotenv/config';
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


/**
 * @fileOverview An AI flow to analyze travel trends and generate a news article.
 * This flow simulates fetching user data, identifying a trend, and then creating content.
 *
 * - generateTravelArticleFromTrends - The main function to trigger the process.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

// Mock function to simulate fetching and analyzing user data
const getTravelTrends = async () => {
  try {
    // In a real app, this would query a collection like 'user_activity'
    // and perform aggregation to find the most viewed/searched/liked locations.
    console.log("Analyzing user travel data to identify trends...");
    const mockTrends = [
      { location: 'Pelourinho', score: 150 },
      { location: 'Farol da Barra', score: 120 },
      { location: 'Praia do Forte', score: 90 },
    ];
    const topTrend = mockTrends[0];
    console.log(`Top trend identified: ${topTrend.location}`);
    return topTrend;
  } catch (error) {
      await logError(error as Error, { flow: 'getTravelTrends' });
      // Return a default or handle error appropriately
      return { location: 'Pelourinho', score: 0 };
  }
};


const articleFromTrendPrompt = ai.definePrompt({
    name: 'articleFromTrendPrompt',
    input: { schema: z.object({
        location: z.string(),
    })},
    output: { schema: z.object({
        title: z.string().describe('A compelling, journalistic-style title for the article in Brazilian Portuguese.'),
        content: z.string().describe('The full content of the article, at least 3 paragraphs long, written in Brazilian Portuguese, highlighting why this location is trending.'),
        category: z.string().describe('The most relevant category for the report (should be "Turismo").'),
        imagePrompt: z.string().describe('A detailed text-to-image prompt in English to generate a photorealistic image that represents the article. For example: "A vibrant, wide-angle shot of tourists exploring the colorful colonial architecture of Pelourinho under a sunny sky."'),
    })},
    prompt: `You are an expert travel journalist for a community news app in Salvador, Brazil.
Your task is to write a complete, engaging, and informative article about a currently trending tourist location.

The trending location is: **{{{location}}}**

Based on this trend, provide the following:
1.  **Title**: A compelling, journalistic title in Brazilian Portuguese about why this location is trending.
2.  **Content**: A well-written article, at least three paragraphs long, in Brazilian Portuguese. It should explain why this spot is popular, what to do there, and be engaging for both locals and tourists.
3.  **Category**: The category for this article must be "Turismo".
4.  **Image Prompt**: A detailed, descriptive prompt in English for a text-to-image model to generate a professional, photorealistic image that visually represents the essence of the article.
`
});


export const generateTravelArticleFromTrendsFlow = ai.defineFlow(
  {
    name: 'generateTravelArticleFromTrendsFlow',
    inputSchema: z.void(),
    outputSchema: z.object({
        articleId: z.string(),
        trend: z.string(),
    }),
  },
  async () => {
    try {
        // Step 1: Analyze data to find trends
        const trend = await getTravelTrends();

        // Step 2: Generate title, content, category, and image prompt based on the trend
        const { output: generatedContent } = await articleFromTrendPrompt({ location: trend.location });
        if (!generatedContent) {
            throw new Error('Failed to generate article content from trend.');
        }

        // Step 3: Save the article to Firestore immediately with a placeholder image
        const docRef = await db.collection("reports").add({
          author: "Analista de Viagens Bot",
          avatar: `https://i.pravatar.cc/150?u=travelbot`,
          handle: "@tendencias_bot",
          isVerified: true,
          corroborations: 0,
          comments: 0,
          createdAt: new Date(),
          originalContent: generatedContent.content,
          title: generatedContent.title,
          summary: generatedContent.content.substring(0, 150) + '...',
          category: generatedContent.category,
          imageUrl: 'https://placehold.co/600x400', // Placeholder
          status: 'processing', // Add a status field
        });

        // Step 4: Trigger image generation asynchronously and update the doc later
        ai.generate({
            model: 'googleai/gemini-2.0-flash-preview-image-generation',
            prompt: generatedContent.imagePrompt,
            config: {
                responseModalities: ['TEXT', 'IMAGE'],
            },
        }).then(async ({ media }) => {
            if (media) {
                await docRef.update({ imageUrl: media.url, status: 'published' });
                console.log(`Image for article ${docRef.id} has been generated and updated.`);
            } else {
                await docRef.update({ status: 'failed' });
                throw new Error(`Image generation failed for article ${docRef.id}.`);
            }
        }).catch(async (error) => {
            await logError(error, { flow: 'generateTravelArticleFromTrendsFlow.imageGen', articleId: docRef.id });
            await docRef.update({ status: 'failed' });
        });
        
        console.log(`Successfully created article ${docRef.id} for trend: ${trend.location}. Image generation is in progress.`);

        // Return immediately to the client
        return {
          articleId: docRef.id,
          trend: trend.location,
        };
    } catch (error) {
        await logError(error as Error, { flow: 'generateTravelArticleFromTrendsFlow' });
        throw error;
    }
  }
);
