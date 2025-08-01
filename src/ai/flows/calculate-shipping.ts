
'use server';
/**
 * @fileOverview An AI flow to simulate shipping cost calculation for a product.
 *
 * - calculateShipping - Simulates calculating shipping cost based on a destination CEP.
 * - CalculateShippingInput - The input type for the calculateShipping function.
 * - CalculateShippingOutput - The return type for the calculateShipping function.
 */

import { ai } from '@/ai/genkit';
import { logError } from '@/app/actions/logging';
import { z } from 'genkit';

const CalculateShippingInputSchema = z.object({
  destinationCep: z.string().describe('The destination Brazilian postal code (CEP) for the shipping calculation.'),
});
export type CalculateShippingInput = z.infer<typeof CalculateShippingInputSchema>;

const CalculateShippingOutputSchema = z.object({
  cost: z.number().describe('The estimated shipping cost in BRL.'),
  estimatedDeliveryDays: z.number().describe('The estimated number of business days for delivery.'),
});
export type CalculateShippingOutput = z.infer<typeof CalculateShippingOutputSchema>;

export async function calculateShipping(input: CalculateShippingInput): Promise<CalculateShippingOutput> {
  return calculateShippingFlow(input);
}

const shippingCalculatorPrompt = ai.definePrompt({
    name: 'shippingCalculatorPrompt',
    input: { schema: CalculateShippingInputSchema },
    output: { schema: CalculateShippingOutputSchema },
    prompt: `You are a shipping cost simulation expert for an e-commerce marketplace based in Salvador, Bahia, Brazil.
Your task is to provide a realistic-sounding shipping estimate for a standard small package (1kg, 20x20x20cm) originating from Salvador (CEP 40000-000).

The destination CEP is: {{{destinationCep}}}

Calculate a plausible shipping cost (named 'cost') and an estimated number of delivery days (named 'estimatedDeliveryDays').

Guidelines:
- Costs within the same city (Salvador, CEPs starting with 40-42) should be between R$ 8.00 and R$ 15.00.
- Costs to other capitals in the Northeast should be between R$ 20.00 and R$ 35.00.
- Costs to capitals in the Southeast (e.g., São Paulo, Rio de Janeiro) should be between R$ 30.00 and R$ 50.00.
- Costs to other regions should be higher, from R$ 50.00 to R$ 90.00.
- Delivery days should range from 1 (same city) to 15 (remote areas).

Return only the JSON object with the cost and estimatedDeliveryDays.
`
});


const calculateShippingFlow = ai.defineFlow(
  {
    name: 'calculateShippingFlow',
    inputSchema: CalculateShippingInputSchema,
    outputSchema: CalculateShippingOutputSchema,
  },
  async (input) => {
    try {
        const { output } = await shippingCalculatorPrompt(input);
        if (!output) {
            throw new Error('Failed to calculate shipping: AI returned no output.');
        }
        return output;
    } catch (error) {
        await logError(error as Error, { flow: 'calculateShippingFlow', input });
        throw new Error('Failed to calculate shipping.');
    }
  }
);
