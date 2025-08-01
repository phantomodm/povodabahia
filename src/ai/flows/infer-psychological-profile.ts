
'use server';
/**
 * @fileOverview An AI flow to infer a user's psychological profile for dating purposes.
 *
 * - inferPsychologicalProfile - A function that analyzes user-provided text to create a profile.
 * - InferPsychologicalProfileInput - The input type for the function.
 * - InferPsychologicalProfileOutput - The return type for the function.
 */

import { ai } from '@/ai/genkit';
import { logError } from '@/app/actions/logging';
import { z } from 'genkit';

const InferPsychologicalProfileInputSchema = z.object({
  relationshipStatus: z.string().describe("The user's self-declared relationship status (e.g., 'Single', 'Divorced', 'Single Parent')."),
  bio: z.string().describe("The user's self-written dating profile biography."),
});
export type InferPsychologicalProfileInput = z.infer<typeof InferPsychologicalProfileInputSchema>;

const InferPsychologicalProfileOutputSchema = z.object({
  lifeStage: z.string().describe("A summary of the user's current life stage, inferred from their status and bio (e.g., 'Single, exploring new connections', 'Focused on career and family')."),
  communicationStyle: z.string().describe("The likely communication style of the user (e.g., 'Direct and open', 'Humorous and witty', 'Thoughtful and reserved')."),
  socialPreference: z.string().describe("The user's likely social preference (e.g., 'Enjoys large groups and parties', 'Prefers small, intimate gatherings', 'A mix of both')."),
  summary: z.string().describe("A brief, one-sentence summary of the user's personality based on their bio."),
});
export type InferPsychologicalProfileOutput = z.infer<typeof InferPsychologicalProfileOutputSchema>;


const profileInferPrompt = ai.definePrompt({
    name: 'profileInferPrompt',
    input: { schema: InferPsychologicalProfileInputSchema },
    output: { schema: InferPsychologicalProfileOutputSchema },
    prompt: `You are an expert psychologist and relationship coach. Your task is to analyze a user's dating profile information to create a brief, insightful psychological summary.
The user's self-declared relationship status is: **{{{relationshipStatus}}}**
The user's self-written bio is:
"{{{bio}}}"

Based *only* on the information provided, generate the following insights. Be positive and encouraging in your analysis.

1.  **Life Stage**: Briefly describe their current life stage based on their status and bio.
2.  **Communication Style**: Infer their likely communication style.
3.  **Social Preference**: Infer their likely social preference (e.g., for large groups or small gatherings).
4.  **Summary**: Provide a single, concise sentence that summarizes their personality.

Return the response in a structured JSON format.
`
});


export const inferPsychologicalProfileFlow = ai.defineFlow(
  {
    name: 'inferPsychologicalProfileFlow',
    inputSchema: InferPsychologicalProfileInputSchema,
    outputSchema: InferPsychologicalProfileOutputSchema,
  },
  async (input) => {
    try {
        const { output } = await profileInferPrompt(input);
        if (!output) {
            throw new Error('Failed to generate psychological profile.');
        }
        return output;
    } catch (error) {
        await logError(error as Error, { flow: 'inferPsychologicalProfileFlow' });
        throw error;
    }
  }
);
