
'use server';
/**
 * @fileOverview An AI flow to score the compatibility between two dating profiles.
 *
 * - scoreDatingProfile - Analyzes two profiles and returns a compatibility score and justification.
 * - ScoreDatingProfileInput - The input type for the function.
 * - ScoreDatingProfileOutput - The return type for the function.
 */

import { ai } from '@/ai/genkit';
import { logError } from '@/app/actions/logging';
import { z } from 'genkit';

const UserProfileSchema = z.object({
  name: z.string().optional(),
  age: z.number().optional(),
  interests: z.array(z.string()).optional(),
  datingBio: z.string().optional(),
  psychologicalProfile: z.object({
    lifeStage: z.string(),
    communicationStyle: z.string(),
    socialPreference: z.string(),
    summary: z.string(),
  }).optional(),
  quizAnswers: z.record(z.string()).optional().describe("A map of quiz question IDs to the user's selected option ID."),
});

export const ScoreDatingProfileInputSchema = z.object({
  currentUser: UserProfileSchema.describe("The profile of the user who is browsing."),
  candidateUser: UserProfileSchema.describe("The profile of the user being considered as a potential match."),
  quizQuestions: z.record(z.string()).optional().describe("A map of question IDs to question text, for context."),
});
export type ScoreDatingProfileInput = z.infer<typeof ScoreDatingProfileInputSchema>;

export const ScoreDatingProfileOutputSchema = z.object({
  compatibilityScore: z.number().min(0).max(100).describe('A compatibility score from 0 to 100, where 100 is a perfect match.'),
  justification: z.string().describe('A brief, one-sentence explanation in Brazilian Portuguese about why these two users might be a good match.'),
});
export type ScoreDatingProfileOutput = z.infer<typeof ScoreDatingProfileOutputSchema>;


const datingScorerPrompt = ai.definePrompt({
    name: 'datingScorerPrompt',
    input: { schema: ScoreDatingProfileInputSchema },
    output: { schema: ScoreDatingProfileOutputSchema },
    prompt: `You are an expert relationship psychologist. Your task is to analyze two user profiles and determine their compatibility score on a scale of 0 to 100.

You must also provide a brief, encouraging justification in Brazilian Portuguese for why they might be a good match.

Analyze the following factors:
1.  **Shared Interests**: More shared interests increase the score.
2.  **Psychological Profile**: Look for complementary life stages, communication styles, and social preferences.
3.  **Bio Content**: Analyze their bios for shared values, humor, or lifestyle compatibility.
4.  **Quiz Answers**: Compare their answers to the dating scenario quizzes. Similar or complementary answers indicate higher compatibility.

**Current User Profile:**
- Name: {{{currentUser.name}}}
- Age: {{{currentUser.age}}}
- Interests: {{#each currentUser.interests}} {{{this}}}{{/each}}
- Bio: {{{currentUser.datingBio}}}
- Psychological Profile: {{{currentUser.psychologicalProfile.summary}}} ({{currentUser.psychologicalProfile.lifeStage}}, {{currentUser.psychologicalProfile.communicationStyle}}, {{currentUser.psychologicalProfile.socialPreference}})
{{#if currentUser.quizAnswers}}
- Quiz Answers:
  {{#each currentUser.quizAnswers}}
  - Question: {{{lookup ../quizQuestions @key}}} / Answer: {{{this}}}
  {{/each}}
{{/if}}


**Candidate User Profile:**
- Name: {{{candidateUser.name}}}
- Age: {{{candidateUser.age}}}
- Interests: {{#each candidateUser.interests}} {{{this}}}{{/each}}
- Bio: {{{candidateUser.datingBio}}}
- Psychological Profile: {{{candidateUser.psychologicalProfile.summary}}} ({{candidateUser.psychologicalProfile.lifeStage}}, {{candidateUser.psychologicalProfile.communicationStyle}}, {{candidateUser.psychologicalProfile.socialPreference}})
{{#if candidateUser.quizAnswers}}
- Quiz Answers:
  {{#each candidateUser.quizAnswers}}
  - Question: {{{lookup ../quizQuestions @key}}} / Answer: {{{this}}}
  {{/each}}
{{/if}}


Provide only the JSON output with the compatibilityScore and justification.
`
});


const scoreDatingProfileFlow = ai.defineFlow(
  {
    name: 'scoreDatingProfileFlow',
    inputSchema: ScoreDatingProfileInputSchema,
    outputSchema: ScoreDatingProfileOutputSchema,
  },
  async (input) => {
    try {
        const { output } = await datingScorerPrompt(input);
        if (!output) {
            throw new Error('Failed to generate dating profile score.');
        }
        return output;
    } catch (error) {
        await logError(error as Error, { flow: 'scoreDatingProfileFlow' });
        // Return a default low score on error to avoid breaking the match list
        return {
            compatibilityScore: 10,
            justification: "Não foi possível analisar a compatibilidade."
        };
    }
  }
);


export async function scoreDatingProfile(input: ScoreDatingProfileInput): Promise<ScoreDatingProfileOutput> {
  return scoreDatingProfileFlow(input);
}
