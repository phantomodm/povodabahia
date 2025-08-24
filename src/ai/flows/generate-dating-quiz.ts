
'use server';
/**
 * @fileOverview An AI flow to automatically generate a scenario-based dating quiz.
 *
 * - generateDatingQuiz - The main function to trigger quiz generation.
 * - GenerateDatingQuizInput - The input type for the function.
 * - GenerateDatingQuizOutput - The return type for the function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';
import { logError } from '@/app/actions/logging';
import { randomUUID } from 'crypto';

const GenerateDatingQuizInputSchema = z.object({
  topic: z.string().describe('The topic for the quiz (e.g., "Communication Styles", "First Date Preferences", "Conflict Resolution").'),
});
export type GenerateDatingQuizInput = z.infer<typeof GenerateDatingQuizInputSchema>;

const GenerateDatingQuizOutputSchema = z.object({
    id: z.string().describe("A unique ID for the quiz, e.g., 'q_topic_name'."),
    title: z.string().describe("A short, engaging title for the quiz in Brazilian Portuguese."),
    description: z.string().describe("A one-sentence description of the quiz's purpose in Brazilian Portuguese."),
    questions: z.array(z.object({
        id: z.string().describe("A unique ID for the question, e.g., 'q1'."),
        text: z.string().describe("The scenario-based question text in Brazilian Portuguese."),
        options: z.array(z.object({
            id: z.string().describe("A unique ID for the option, e.g., 'q1o1'."),
            text: z.string().describe("The answer option text in Brazilian Portuguese, reflecting a clear personality trait or approach."),
        })).length(4).describe("An array of exactly 4 distinct answer options."),
    })).length(1).describe("An array containing exactly one question object."),
});
export type GenerateDatingQuizOutput = z.infer<typeof GenerateDatingQuizOutputSchema>;


export async function generateDatingQuiz(input: GenerateDatingQuizInput): Promise<GenerateDatingQuizOutput> {
  return generateDatingQuizFlow(input);
}


const quizGeneratorPrompt = ai.definePrompt({
    name: 'datingQuizGeneratorPrompt',
    input: { schema: GenerateDatingQuizInputSchema },
    output: { schema: GenerateDatingQuizOutputSchema },
    prompt: `You are an expert in relationship psychology and an engaging content creator.
Your task is to create a complete, scenario-based dating quiz based on a given topic.
The quiz must be in Brazilian Portuguese.

The quiz topic is: **{{{topic}}}**

Based on this topic, generate a complete JSON object with the following structure:
1.  **id**: A unique ID for the quiz. Format it as 'q_' followed by the topic in snake_case (e.g., 'q_conflict_resolution').
2.  **title**: A short, catchy title for the quiz.
3.  **description**: A one-sentence summary explaining what the quiz is about.
4.  **questions**: An array containing exactly ONE question object.
    - **id**: The question ID, formatted as 'q1'.
    - **text**: The question itself, framed as a relatable scenario.
    - **options**: An array of EXACTLY FOUR distinct answer options. Each option should:
        - Have a unique ID, formatted as 'q1o1', 'q1o2', etc.
        - Have clear, concise text that represents a different personality archetype or approach (e.g., analytical, spontaneous, empathetic, practical).

Example Scenario: If the topic is "First Date Nerves", the question could be "Você está se arrumando para um primeiro encontro e a ansiedade bate. O que você faz?". The options should reflect different coping mechanisms.

Return ONLY the valid JSON object.
`
});


const generateDatingQuizFlow = ai.defineFlow(
  {
    name: 'generateDatingQuizFlow',
    inputSchema: GenerateDatingQuizInputSchema,
    outputSchema: GenerateDatingQuizOutputSchema,
  },
  async (input) => {
    try {
        const { output } = await quizGeneratorPrompt(input);
        if (!output) {
            throw new Error('Failed to generate quiz content.');
        }

        // Ensure IDs are truly unique, even if the model provides duplicates.
        output.id = `q_${randomUUID()}`;
        output.questions[0].id = `q1_${randomUUID()}`;
        output.questions[0].options.forEach((opt, index) => {
            opt.id = `q1o${index + 1}_${randomUUID()}`;
        });
        
        return output;
    } catch (error) {
        await logError(error as Error, { flow: 'generateDatingQuizFlow', input });
        throw error;
    }
  }
);
