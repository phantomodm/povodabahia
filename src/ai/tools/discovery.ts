
'use server';

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

type PlaceResult = {
    name: string;
    formatted_address: string;
    rating: number;
    user_ratings_total: number;
    place_id: string;
    types: string[];
}

// Helper function to fetch data from an API
async function fetcher(url: string) {
    const { default: fetch } = await import('node-fetch');
    const response = await fetch(url);
    if (!response.ok) {
        throw new Error(`API call failed with status: ${response.status}`);
    }
    return response.json();
}

export const discoverThingsToDoTool = ai.defineTool(
    {
        name: 'discoverThingsToDo',
        description: 'Discovers a list of famous, real-world tourist attractions, restaurants, and points of interest in a given city using the Google Places API.',
        inputSchema: z.object({
            city: z.string().describe("The city to search for a location in, e.g., 'Salvador, Bahia, Brazil' or 'Ilhéus, Bahia, Brazil'"),
        }),
        outputSchema: z.array(z.object({
            name: z.string().describe("The name of the location."),
            address: z.string().describe("The full address of the location."),
            rating: z.number().describe("The user rating of the location (out of 5)."),
            type: z.string().describe("The primary category of the place (e.g., restaurant, museum, park)."),
            mapsUrl: z.string().url().describe("A URL to Google Maps for directions."),
        }))
    },
    async (input) => {
        const apiKey = process.env.GOOGLE_PLACES_API_KEY;
        if (!apiKey) {
            throw new Error("GOOGLE_PLACES_API_KEY is not set in the environment.");
        }
        
        const searchQuery = `principais pontos turísticos e restaurantes em ${input.city}`;
        const searchUrl = `https://maps.googleapis.com/maps/api/place/textsearch/json?query=${encodeURIComponent(searchQuery)}&key=${apiKey}&language=pt-BR`;
        
        const searchResults: any = await fetcher(searchUrl);

        if (searchResults.status !== 'OK' || searchResults.results.length === 0) {
            console.error("Google Places API error:", searchResults);
            throw new Error(`Could not find any tourist locations for ${input.city}`);
        }
        
        const places = searchResults.results
            .filter((p: PlaceResult) => p.rating && p.rating >= 4.0 && p.user_ratings_total > 50)
            .slice(0, 10) // Take the top 10 relevant results
            .map((p: PlaceResult) => ({
                name: p.name,
                address: p.formatted_address,
                rating: p.rating,
                // Get a more user-friendly type
                type: p.types.find(t => !['point_of_interest', 'establishment'].includes(t)) || 'attraction',
                mapsUrl: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(p.name)}&query_place_id=${p.place_id}`
            }));

        return places;
    }
);
