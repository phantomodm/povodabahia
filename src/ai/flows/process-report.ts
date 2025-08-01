
'use server';
/**
 * @fileOverview An AI flow to process a user-submitted news report.
 * It moderates the content, generates a title, summary, category, and a relevant image.
 *
 * - processReport - The main function to process the report.
 * - ProcessReportInput - The input type for the processReport function.
 * - ProcessReportOutput - The return type for the processReport function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';
import { moderateContent } from './moderate-content';
import { logError } from '@/app/actions/logging';

const ProcessReportInputSchema = z.object({
  reportContent: z.string().describe('The raw, user-submitted content of the news report.'),
  location: z.string().optional().describe('The location where the report is relevant, e.g., "Pelourinho, Salvador". This will be used to contextualize the news.'),
});
export type ProcessReportInput = z.infer<typeof ProcessReportInputSchema>;

const ProcessReportOutputSchema = z.object({
  isSafe: z.boolean().describe('Whether the content is safe and complies with community guidelines.'),
  reason: z.string().optional().describe('The reason for flagging the content, if it is not safe.'),
  title: z.string().describe('A compelling, journalistic-style title for the report.'),
  summary: z.string().describe('A concise one-sentence summary of the report.'),
  category: z.string().describe('The most relevant category for the report (e.g., "Serviço Público", "Cultura", "Esporte", "Policial", "Política", "Meio Ambiente").'),
  imageUrl: z.string().url().describe('A URL to an image generated to visually represent the report.'),
});
export type ProcessReportOutput = z.infer<typeof ProcessReportOutputSchema>;

export async function processReport(input: ProcessReportInput): Promise<ProcessReportOutput> {
  return processReportFlow(input);
}

const reportEnhancerPrompt = ai.definePrompt({
    name: 'reportEnhancerPrompt',
    input: { schema: ProcessReportInputSchema },
    output: { schema: z.object({
        title: ProcessReportOutputSchema.shape.title,
        summary: ProcessReportOutputSchema.shape.summary,
        category: ProcessReportOutputSchema.shape.category,
        imagePrompt: z.string().describe('A detailed text-to-image prompt to generate a photorealistic image that represents the news report. This prompt should be in English.'),
    })},
    prompt: `You are a helpful assistant for a community news app in Salvador, Brazil.
Your task is to analyze the following user-submitted report and generate a journalistic title, a one-sentence summary, a category, and an English text-to-image prompt.

{{#if location}}
The report is specifically about the **{{{location}}}** area. Use this to make the title and summary more specific.
{{/if}}

Report Content:
{{{reportContent}}}

Based on the content, provide the following:
1.  **Title**: A compelling, journalistic title in Brazilian Portuguese.
2.  **Summary**: A concise, one-sentence summary in Brazilian Portuguese.
3.  **Category**: The single most relevant category from this list: "Serviço Público", "Cultura", "Esporte", "Policial", "Política", "Meio Ambiente".
4.  **Image Prompt**: A detailed, descriptive prompt in English for a text-to-image model to generate a photorealistic image that visually represents the essence of the report. For example: "A dramatic photo of a burst water pipe flooding a cobblestone street in a historic city, with residents looking on." or "A vibrant, wide-angle shot of a crowded street festival with musicians playing drums."
`
});


const processReportFlow = ai.defineFlow(
  {
    name: 'processReportFlow',
    inputSchema: ProcessReportInputSchema,
    outputSchema: ProcessReportOutputSchema,
  },
  async (input) => {
    try {
        // Step 1: Moderate the content
        const moderationResult = await moderateContent({ text: input.reportContent });
        if (!moderationResult.isSafe) {
          return {
            isSafe: false,
            reason: moderationResult.reason,
            title: 'Conteúdo Impróprio',
            summary: '',
            category: 'N/A',
            imageUrl: '',
          };
        }

        // Step 2: Generate title, summary, category, and image prompt
        const { output: enhancedContent } = await reportEnhancerPrompt(input);
        if (!enhancedContent) {
            throw new Error('Failed to enhance report content.');
        }

        // Step 3: Generate the image in parallel
        const { media } = await ai.generate({
            model: 'googleai/gemini-2.0-flash-preview-image-generation',
            prompt: enhancedContent.imagePrompt,
            config: {
                responseModalities: ['TEXT', 'IMAGE'],
            },
        });

        if (!media) {
            throw new Error('Failed to generate an image for the report.');
        }

        return {
          isSafe: true,
          title: enhancedContent.title,
          summary: enhancedContent.summary,
          category: enhancedContent.category,
          imageUrl: media.url,
        };
    } catch (error) {
        await logError(error as Error, { flow: 'processReportFlow', input });
        throw error;
    }
  }
);
