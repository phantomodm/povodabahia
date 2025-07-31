
'use server';

import { ai } from '@/ai/genkit';
import { z } from 'genkit';
import Geohash from 'latlon-geohash';

type PlaceResult = {
    name: string;
    formatted_address: string;
    rating: number;
    user_ratings_total: number;
    place_id: string;
    types: string[];
    geometry: {
        location: {
            lat: number;
            lng: number;
        }
    }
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

export const discoverLocationTool = ai.defineTool(
    {
        name: 'discoverLocationTool',
        description: 'Discovers a single, famous, real-world tourist attraction in a given city using the Google Places API and returns its details including a geohash.',
        inputSchema: z.object({
            city: z.string().describe("The city to search for a location in, e.g., 'Salvador, Bahia, Brazil' or 'Ilhéus, Bahia, Brazil'"),
        }),
        outputSchema: z.object({
            name: z.string().describe("The name of the location."),
            address: z.string().describe("The full address of the location."),
            rating: z.number().describe("The user rating of the location (out of 5)."),
            type: z.string().describe("The primary category of the place (e.g., restaurant, museum, park)."),
            geohash: z.string().describe("The geohash of the location's coordinates."),
            googleMapsUrl: z.string().url().describe("A URL to Google Maps for directions."),
        })
    },
    async (input) => {
        const apiKey = process.env.GOOGLE_PLACES_API_KEY;
        if (!apiKey) {
            throw new Error("GOOGLE_PLACES_API_KEY is not set in the environment.");
        }
        
        const searchQuery = `principais pontos turísticos em ${input.city}`;
        const searchUrl = `https://maps.googleapis.com/maps/api/place/textsearch/json?query=${encodeURIComponent(searchQuery)}&key=${apiKey}&language=pt-BR`;
        
        const searchResults: any = await fetcher(searchUrl);

        if (searchResults.status !== 'OK' || searchResults.results.length === 0) {
            console.error("Google Places API error:", searchResults);
            throw new Error(`Could not find any tourist locations for ${input.city}`);
        }
        
        // Find the most relevant place (e.g., highest rating and significant number of reviews)
        const topPlace: PlaceResult | undefined = searchResults.results
            .filter((p: PlaceResult) => p.rating && p.user_ratings_total > 100)
            .sort((a: PlaceResult, b: PlaceResult) => b.rating - a.rating)[0];

        if (!topPlace) {
             throw new Error(`Could not find a suitable tourist location for ${input.city}`);
        }
        
        const { lat, lng } = topPlace.geometry.location;
        const geohash = Geohash.encode(lat, lng, 7);

        return {
            name: topPlace.name,
            address: topPlace.formatted_address,
            rating: topPlace.rating,
            // Get a more user-friendly type
            type: topPlace.types.find(t => !['point_of_interest', 'establishment'].includes(t)) || 'attraction',
            geohash: geohash,
            googleMapsUrl: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(topPlace.name)}&query_place_id=${topPlace.place_id}`
        };
    }
);
