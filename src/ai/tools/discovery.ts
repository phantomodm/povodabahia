
'use server';

import { ai } from '@/ai/genkit';
import { z } from 'genkit';
import Geohash from 'latlon-geohash';

// Helper function to fetch data from an API
async function fetcher(url: string) {
    const { default: fetch } = await import('node-fetch');
    const response = await fetch(url);
    if (!response.ok) {
        throw new Error(`API call failed with status: ${response.status}`);
    }
    return response.json();
}

export const discoverLocationTool = ai.defineTool(
    {
        name: 'discoverLocation',
        description: 'Discovers a single, famous, real-world tourist attraction in a given city using the Google Places API. Use this tool to get ideas for places to feature.',
        inputSchema: z.object({
            city: z.string().describe("The city to search for a location in, e.g., 'Salvador, Bahia, Brazil' or 'Ilhéus, Bahia, Brazil'"),
        }),
        outputSchema: z.object({
            locationName: z.string().describe("The name of the famous tourist attraction."),
            geohash: z.string().describe("The geohash for the location."),
        })
    },
    async (input) => {
        const apiKey = process.env.GOOGLE_PLACES_API_KEY;
        if (!apiKey) {
            throw new Error("GOOGLE_PLACES_API_KEY is not set in the environment.");
        }
        
        // 1. Search for a prominent tourist attraction in the given city.
        const searchQuery = `pontos turísticos famosos em ${input.city}`;
        const searchUrl = `https://maps.googleapis.com/maps/api/place/textsearch/json?query=${encodeURIComponent(searchQuery)}&key=${apiKey}&language=pt-BR`;
        
        const searchResults: any = await fetcher(searchUrl);

        if (searchResults.status !== 'OK' || searchResults.results.length === 0) {
            throw new Error(`Could not find any tourist locations for ${input.city}`);
        }

        // 2. Pick a random, highly-rated result to avoid repetition.
        const validResults = searchResults.results.filter((r: any) => r.rating && r.rating >= 4.0);
        const chosenPlace = validResults[Math.floor(Math.random() * validResults.length)];

        const locationName = chosenPlace.name;
        const lat = chosenPlace.geometry.location.lat;
        const lng = chosenPlace.geometry.location.lng;

        // 3. Convert coordinates to a geohash for storage/querying.
        const geohash = Geohash.encode(lat, lng, 8);

        console.log(`Discovery Tool: Found "${locationName}" in ${input.city} at [${lat}, ${lng}], geohash: ${geohash}`);
        
        return {
            locationName,
            geohash
        };
    }
);
