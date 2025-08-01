
'use server';
/**
 * @fileOverview An AI flow to estimate the cost of a home service request.
 *
 * - estimateServiceCost - Analyzes a user's problem description to provide a cost estimate.
 * - ServiceCostEstimateInput - The input type for the function.
 * - ServiceCostEstimateOutput - The return type for the function.
 */

import { ai } from '@/ai/genkit';
import { logError } from '@/app/actions/logging';
import { z } from 'genkit';

const ServiceCostEstimateInputSchema = z.object({
  serviceType: z.string().describe("The type of professional required (e.g., 'Encanador', 'Eletricista')."),
  description: z.string().describe("The user's description of the problem."),
});
export type ServiceCostEstimateInput = z.infer<typeof ServiceCostEstimateInputSchema>;

const ServiceCostEstimateOutputSchema = z.object({
  estimatedMinPrice: z.number().describe('The estimated minimum cost for the service in BRL. This should be based on labor and potential basic materials.'),
  estimatedMaxPrice: z.number().describe('The estimated maximum cost for the service in BRL. This should account for more complex scenarios or higher-end materials.'),
  potentialMaterials: z.array(z.string()).describe('A list of potential materials or parts that might be needed to complete the job.'),
  estimatedTime: z.string().describe("A string representing the estimated time to complete the job (e.g., '1-2 hours', '30 minutes')."),
});
export type ServiceCostEstimateOutput = z.infer<typeof ServiceCostEstimateOutputSchema>;

export async function estimateServiceCost(input: ServiceCostEstimateInput): Promise<ServiceCostEstimateOutput> {
  return estimateServiceCostFlow(input);
}

const serviceEstimatorPrompt = ai.definePrompt({
    name: 'serviceEstimatorPrompt',
    input: { schema: ServiceCostEstimateInputSchema },
    output: { schema: ServiceCostEstimateOutputSchema },
    prompt: `You are an expert Brazilian tradesperson, specializing as a 'faz-tudo' (a handyman).
Your task is to analyze a user's service request and provide a realistic cost and time estimate.

The request is for the following type of professional: **{{{serviceType}}}**

The user described the problem as follows:
"{{{description}}}"

Based *only* on the information provided, generate the following insights for the professional who will receive this request. The currency is Brazilian Real (BRL).

1.  **Estimated Price Range**: Provide a realistic minimum and maximum price range. The minimum should cover basic labor. The maximum should account for potential complications or more expensive parts.
2.  **Potential Materials**: List the most likely materials or parts needed.
3.  **Estimated Time**: Estimate how long the job might take.

Guidelines for Pricing (in BRL):
- Simple visit/consultation: R$ 50-80
- Basic repairs (e.g., changing a faucet, installing a light fixture): R$ 80-150
- Medium repairs (e.g., unblocking a pipe, fixing a short circuit): R$ 150-300
- Complex jobs (e.g., finding a hidden leak, rewiring a section): R$ 300-600+

Return the response in a structured JSON format.
`
});


const estimateServiceCostFlow = ai.defineFlow(
  {
    name: 'estimateServiceCostFlow',
    inputSchema: ServiceCostEstimateInputSchema,
    outputSchema: ServiceCostEstimateOutputSchema,
  },
  async (input) => {
    try {
        const { output } = await serviceEstimatorPrompt(input);
        if (!output) {
            throw new Error('Failed to generate service cost estimate.');
        }
        return output;
    } catch (error) {
        await logError(error as Error, { flow: 'estimateServiceCostFlow', input });
        throw new Error('Failed to generate service cost estimate.');
    }
  }
);
