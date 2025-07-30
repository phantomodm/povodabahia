
'use server';

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

export const discoverLocationTool = ai.defineTool(
    {
        name: 'discoverLocation',
        description: 'Discovers a single, famous, real-world tourist attraction in a given city. Use this tool to get ideas for places to feature.',
        inputSchema: z.object({
            city: z.string().describe("The city to search for a location in, e.g., 'Salvador, Bahia, Brazil' or 'Ilhéus, Bahia, Brazil'"),
        }),
        outputSchema: z.object({
            locationName: z.string().describe("The name of the famous tourist attraction."),
            geohash: z.string().describe("The geohash for the location."),
        })
    },
    async (input) => {
        // This is a more advanced mock that can handle multiple cities.
        // In a real application, this could call a database or the Google Places API.
        const locationsDb = {
            "salvador": [
                { locationName: 'Pelourinho', geohash: '6gyf2k3g' },
                { locationName: 'Elevador Lacerda', geohash: '6gyf2j5n' },
                { locationName: 'Farol da Barra', geohash: '6gyf2hdt' },
                { locationName: 'Mercado Modelo', geohash: '6gyf2j5p' },
                { locationName: 'Igreja do Bonfim', geohash: '6gyf8b3y' },
            ],
            "ilheus": [
                { locationName: 'Catedral de São Sebastião', geohash: '6gztfgzr' },
                { locationName: 'Bar Vesúvio', geohash: '6gztfgz2' },
                { locationName: 'Praia dos Milionários', geohash: '6gzt7cbs' },
                { locationName: 'Lagoa Encantada', geohash: '6gztu4j6' },
                { locationName: 'Centro Histórico de Ilhéus', geohash: '6gztfgx7' },
            ]
        };

        const cityKey = input.city.toLowerCase().includes('ilheus') ? 'ilheus' : 'salvador';
        const locations = locationsDb[cityKey];
        
        return locations[Math.floor(Math.random() * locations.length)];
    }
);
