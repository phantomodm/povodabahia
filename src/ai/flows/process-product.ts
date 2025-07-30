
'use server';
/**
 * @fileOverview An AI flow to process a new product listing.
 * It generates a detailed description, a category, and a visually representative image.
 *
 * - processProduct - The main function to process the product.
 * - ProcessProductInput - The input type for the processProduct function.
 * - ProcessProductOutput - The return type for the processProduct function.
 */

import { genkit, AI } from 'genkit';
import { googleAI } from '@genkit-ai/googleai';
import { z } from 'genkit';
import { getSellerProfile } from '@/app/actions/sellers';

const ProcessProductInputSchema = z.object({
  name: z.string().describe('The name of the product.'),
  description: z.string().describe('A brief, user-provided description of the product.'),
  sellerId: z.string().describe('The ID of the seller listing the product.'),
});
export type ProcessProductInput = z.infer<typeof ProcessProductInputSchema>;

const ProcessProductOutputSchema = z.object({
  enhancedDescription: z.string().describe('A compelling, detailed, and marketable description for the product listing in Brazilian Portuguese.'),
  category: z.string().describe('The most relevant category for the product (e.g., "Acessórios", "Instrumentos", "Vestuário", "Decoração").'),
  imageUrl: z.string().url().describe('A URL to an image generated to visually represent the product.'),
});
export type ProcessProductOutput = z.infer<typeof ProcessProductOutputSchema>;


const productEnhancerPromptTemplate = {
    name: 'productEnhancerPrompt',
    input: { schema: ProcessProductInputSchema },
    output: { schema: z.object({
        enhancedDescription: ProcessProductOutputSchema.shape.enhancedDescription,
        category: ProcessProductOutputSchema.shape.category,
        imagePrompt: z.string().describe('A detailed text-to-image prompt in English to generate a high-quality, photorealistic image of the product, suitable for an e-commerce listing. For example: "A professional studio shot of a handcrafted leather bag on a clean white background."'),
    })},
    prompt: `You are an expert e-commerce assistant for a marketplace in Salvador, Brazil, that sells local crafts and products.
Your task is to analyze the following user-submitted product information and generate a compelling description, a category, and an English text-to-image prompt.

Product Name: {{{name}}}
Product Description: {{{description}}}

Based on the information, provide the following:
1.  **Enhanced Description**: A detailed and attractive description in Brazilian Portuguese, highlighting the product's features, materials, and cultural value.
2.  **Category**: The single most relevant category from this list: "Acessórios", "Instrumentos", "Vestuário", "Decoração".
3.  **Image Prompt**: A detailed, descriptive prompt in English for a text-to-image model. The generated image should be a visually appealing, professional studio shot of the product, set against a simple and clean background (e.g., white or a solid neutral color). The final image must be suitable for a high-quality e-commerce platform.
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

    // Future enhancement: Add logic here to support multiple AI providers.
    // Example:
    // if (sellerProfile?.openAIApiKey) {
    //   const { openAI } = await import('@genkit-ai/openai');
    //   return new AI({ plugins: [openAI({ apiKey: sellerProfile.openAIApiKey })] });
    // }
    
    if (sellerProfile?.googleApiKey) {
        return new AI({
            plugins: [
                googleAI({ apiKey: sellerProfile.googleApiKey })
            ]
        });
    }

    // Fallback to the default application-wide AI instance if no key is found
    // This could be changed to throw an error to enforce seller-provided keys.
    const { ai } = await import('@/ai/genkit');
    return ai;
}


export const processProductFlow = genkit.defineFlow(
  {
    name: 'processProductFlow',
    inputSchema: ProcessProductInputSchema,
    outputSchema: ProcessProductOutputSchema,
  },
  async (input) => {
    
    const sellerAI = await getSellerAI(input.sellerId);
    
    // Define the prompt using the dynamic AI instance
    const productEnhancerPrompt = sellerAI.definePrompt(productEnhancerPromptTemplate);
    
    // Step 1: Generate enhanced description, category, and image prompt
    const { output: enhancedContent } = await productEnhancerPrompt(input);
    if (!enhancedContent) {
        throw new Error('Failed to enhance product content.');
    }

    // Step 2: Generate the image in parallel
    const imageGenerationPromise = sellerAI.generate({
        model: 'googleai/gemini-2.0-flash-preview-image-generation',
        prompt: enhancedContent.imagePrompt,
        config: {
            responseModalities: ['TEXT', 'IMAGE'],
        },
    });

    // Await the image generation
    const { media } = await imageGenerationPromise;
    if (!media) {
        throw new Error('Failed to generate an image for the product.');
    }

    return {
      enhancedDescription: enhancedContent.enhancedDescription,
      category: enhancedContent.category,
      imageUrl: media.url,
    };
  }
);


export async function processProduct(input: ProcessProductInput): Promise<ProcessProductOutput> {
  return processProductFlow(input);
}
