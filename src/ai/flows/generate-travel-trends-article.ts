
'use server';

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
    // Step 1: Analyze data to find trends
    const trend = await getTravelTrends();

    // Step 2: Generate title, content, category, and image prompt based on the trend
    const { output: generatedContent } = await articleFromTrendPrompt({ location: trend.location });
    if (!generatedContent) {
        throw new Error('Failed to generate article content from trend.');
    }

    // Step 3: Generate the image for the article
    const { media } = await ai.generate({
        model: 'googleai/gemini-2.0-flash-preview-image-generation',
        prompt: generatedContent.imagePrompt,
        config: {
            responseModalities: ['TEXT', 'IMAGE'],
        },
    });
    if (!media) {
        throw new Error('Failed to generate an image for the article.');
    }

    // Step 4: Save the new article to the 'reports' collection in Firestore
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
      imageUrl: media.url,
    });
    
    console.log(`Successfully generated article ${docRef.id} for trend: ${trend.location}`);

    return {
      articleId: docRef.id,
      trend: trend.location,
    };
  }
);
