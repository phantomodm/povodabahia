
'use server';
/**
 * @fileOverview An AI flow to process a new product listing.
 * It generates a detailed description, a category, and a visually representative image.
 *
 * - processProduct - The main function to process the product.
 * - ProcessProductInput - The input type for the processProduct function.
 * - ProcessProductOutput - The return type for the processProduct function.
 */

import { ai } from '@/ai/genkit';
import { AI } from 'genkit';
import { googleAI } from '@genkit-ai/googleai';
import { z } from 'genkit';
import { getSellerProfile } from '@/app/actions/sellers';
import { logError } from '@/app/actions/logging';

const ProcessProductInputSchema = z.object({
  name: z.string().describe('The name of the product or service.'),
  description: z.string().describe('A brief, user-provided description of the product or service.'),
  sellerId: z.string().describe('The ID of the seller listing the product.'),
});
export type ProcessProductInput = z.infer<typeof ProcessProductInputSchema>;

const ProcessProductOutputSchema = z.object({
  enhancedDescription: z.string().describe('A compelling, detailed, and marketable description for the product listing in Brazilian Portuguese.'),
  category: z.string().describe('The most relevant category for the product (e.g., "Acessórios", "Instrumentos", "Vestuário", "Decoração", "Tours").'),
  imageUrl: z.string().url().describe('A URL to an image generated to visually represent the product.'),
});
export type ProcessProductOutput = z.infer<typeof ProcessProductOutputSchema>;


const productEnhancerPromptTemplate = {
    name: 'productEnhancerPrompt',
    input: { schema: ProcessProductInputSchema },
    output: { schema: z.object({
        enhancedDescription: ProcessProductOutputSchema.shape.enhancedDescription,
        category: ProcessProductOutputSchema.shape.category,
        imagePrompt: z.string().describe('A detailed text-to-image prompt in English to generate a high-quality, photorealistic image of the product or service, suitable for a listing. For products, use a studio shot style. For services/tours, describe a scene representing the experience. Example for a tour: "A vibrant, wide-angle shot of a happy group of tourists following a guide through the colorful colonial streets of Pelourinho, Salvador."'),
    })},
    prompt: `You are an expert e-commerce assistant for a marketplace in Salvador, Brazil, that sells local crafts, products, and tourist experiences.
Your task is to analyze the following user-submitted listing information and generate a compelling description, a category, and an English text-to-image prompt.

Listing Name: {{{name}}}
Listing Description: {{{description}}}

Based on the information, provide the following:
1.  **Enhanced Description**: A detailed and attractive description in Brazilian Portuguese, highlighting the item's features, cultural value, or the experience offered.
2.  **Category**: The single most relevant category from this list: "Acessórios", "Instrumentos", "Vestuário", "Decoração", "Tours".
3.  **Image Prompt**: A detailed, descriptive prompt in English for a text-to-image model. The generated image should be visually appealing and professional.
    - For physical products, describe a studio shot against a simple, clean background (e.g., white or solid neutral color).
    - For services or tours, describe a photorealistic scene that captures the essence of the experience.
`
};


/**
 * Dynamically configures and returns an AI instance based on the seller's profile.
 * This allows using seller-specific API keys and providers.
 * @param sellerId The ID of the seller.
 * @returns A configured Genkit AI instance.
 */
async function getSellerAI(sellerId: string): Promise<AI> {
    const sellerProfile = await getSellerProfile(sellerId);
    
    if (sellerProfile?.googleApiKey) {
        return new AI({
            plugins: [
                googleAI({ apiKey: sellerProfile.googleApiKey })
            ]
        });
    }

    return ai;
}


const processProductFlow = ai.defineFlow(
  {
    name: 'processProductFlow',
    inputSchema: ProcessProductInputSchema,
    outputSchema: ProcessProductOutputSchema,
  },
  async (input) => {
    try {
        const sellerAI = await getSellerAI(input.sellerId);
        
        const productEnhancerPrompt = sellerAI.definePrompt(productEnhancerPromptTemplate);
        
        const { output: enhancedContent } = await productEnhancerPrompt(input);
        if (!enhancedContent) {
            throw new Error('Failed to enhance product content.');
        }

        const { media } = await sellerAI.generate({
            model: 'googleai/gemini-2.0-flash-preview-image-generation',
            prompt: enhancedContent.imagePrompt,
            config: {
                responseModalities: ['TEXT', 'IMAGE'],
            },
        });

        if (!media) {
            throw new Error('Failed to generate an image for the product.');
        }

        return {
          enhancedDescription: enhancedContent.enhancedDescription,
          category: enhancedContent.category,
          imageUrl: media.url,
        };
    } catch (error) {
        await logError(error as Error, { flow: 'processProductFlow', input });
        throw error;
    }
  }
);


export async function processProduct(input: ProcessProductInput): Promise<ProcessProductOutput> {
  return processProductFlow(input);
}
