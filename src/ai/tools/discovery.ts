
'use server';

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

export const discoverLocationTool = ai.defineTool(
    {
        name: 'discoverLocation',
        description: 'Discovers a single, famous, real-world tourist attraction in a given city. Use this tool to get ideas for places to feature.',
        inputSchema: z.object({
            city: z.string().describe("The city to search for a location in, e.g., 'Salvador, Bahia, Brazil'"),
        }),
        outputSchema: z.object({
            locationName: z.string().describe("The name of the famous tourist attraction."),
            geohash: z.string().describe("The geohash for the location."),
        })
    },
    async (input) => {
        // This is a simplified mock. In a real application, this could call a database,
        // the Google Places API, or use another AI call to get a real location.
        // For this prototype, we'll use a predefined list to ensure predictable results.
        const locations = [
            { locationName: 'Pelourinho', geohash: '6gyf2k3g' },
            { locationName: 'Elevador Lacerda', geohash: '6gyf2j5n' },
            { locationName: 'Farol da Barra', geohash: '6gyf2hdt' },
            { locationName: 'Mercado Modelo', geohash: '6gyf2j5p' },
            { locationName: 'Igreja do Bonfim', geohash: '6gyf8b3y' },
        ];
        // The mock will return a random location from the list regardless of the city input for now.
        return locations[Math.floor(Math.random() * locations.length)];
    }
);
