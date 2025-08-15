
'use server';

import 'dotenv/config';
import { db } from '@/lib/firebase-admin';
import { logError } from '@/app/actions/logging';

/**
 * @fileOverview An AI flow to automatically generate a news article on a given topic.
 * It creates a title, content, category, an image, and saves it to the database.
 *
 * - generateArticle - The main function to trigger the article generation.
 * - GenerateArticleInput - The input type for the generateArticle function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const GenerateArticleInputSchema = z.object({
  topic: z.string().describe('The topic for the article to be written about.'),
  callToAction: z.string().optional().describe('An optional call-to-action to append at the end of the article.'),
});
export type GenerateArticleInput = z.infer<typeof GenerateArticleInputSchema>;

// The output is the ID of the created article document
const GenerateArticleOutputSchema = z.object({
    articleId: z.string(),
});


export async function generateArticle(input: GenerateArticleInput): Promise<any> {
  return generateArticleFlow(input);
}

const articleGeneratorPrompt = ai.definePrompt({
    name: 'articleGeneratorPrompt',
    input: { schema: GenerateArticleInputSchema },
    output: { schema: z.object({
        title: z.string().describe('A compelling, journalistic-style title for the article in Brazilian Portuguese.'),
        content: z.string().describe('The full content of the article, at least 3 paragraphs long, written in Brazilian Portuguese.'),
        category: z.string().describe('The most relevant category for the report (e.g., "Turismo", "Serviço Público", "Cultura", "Esporte", "Policial", "Política", "Meio Ambiente").'),
        imagePrompt: z.string().describe('A detailed text-to-image prompt in English to generate a photorealistic image that represents the article. For example: "A vibrant, wide-angle shot of a crowded street festival with musicians playing drums."'),
    })},
    prompt: `You are an expert journalist and content creator for a community news app in Salvador, Brazil.
Your task is to write a complete, engaging, and informative article about the following topic.

Topic: {{{topic}}}

Based on the topic, provide the following:
1.  **Title**: A compelling, journalistic title in Brazilian Portuguese.
2.  **Content**: A well-written article, at least three paragraphs long, in Brazilian Portuguese. It should be informative and engaging for the local community.
3.  **Category**: The single most relevant category from this list: "Turismo", "Serviço Público", "Cultura", "Esporte", "Policial", "Política", "Meio Ambiente".
4.  **Image Prompt**: A detailed, descriptive prompt in English for a text-to-image model to generate a professional, photorealistic image that visually represents the essence of the article.

{{#if callToAction}}
After writing the article content, append the following call-to-action text exactly as it is written, including any markdown formatting for links.
Call to Action: {{{callToAction}}}
{{/if}}
`
});


const generateArticleFlow = ai.defineFlow(
  {
    name: 'generateArticleFlow',
    inputSchema: GenerateArticleInputSchema,
    outputSchema: GenerateArticleOutputSchema,
  },
  async (input) => {
    try {
        // Step 1: Generate title, content, category, and image prompt
        const { output: generatedContent } = await articleGeneratorPrompt(input);
        if (!generatedContent) {
            throw new Error('Failed to generate article content.');
        }

        // Step 2: Generate the image in parallel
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

        // Step 3: Save the new article to Firestore
        const docRef = await db.collection("reports").add({
          author: "Povo da Bahia Bot",
          avatar: `https://i.pravatar.cc/150?u=bot`,
          handle: "@povo_bot",
          isVerified: true,
          corroborations: 0,
          comments: 0,
          createdAt: new Date(),
          originalContent: generatedContent.content,
          title: generatedContent.title,
          summary: generatedContent.content, // Store the full content as summary for display
          category: generatedContent.category,
          imageUrl: media.url,
          status: 'published'
        });

        return {
          articleId: docRef.id,
        };
    } catch (error) {
        await logError(error as Error, { flow: 'generateArticleFlow', input });
        throw error;
    }
  }
);
