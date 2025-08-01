
'use server';

import { ai } from '@/ai/genkit';
import { z } from 'genkit';
import Geohash from 'latlon-geohash';
import admin from 'firebase-admin';
import { getApps } from 'firebase-admin/app';
import { logError } from '@/app/actions/logging';

if (!getApps().length) {
  const serviceAccount = process.env.FIREBASE_SERVICE_ACCOUNT;
  if (serviceAccount) {
    admin.initializeApp({
      credential: admin.credential.cert(JSON.parse(serviceAccount)),
    });
  } else {
    admin.initializeApp();
  }
}
const db = admin.firestore();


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

const PlaceSchema = z.object({
    name: z.string().describe("The name of the location."),
    address: z.string().describe("The full address of the location."),
    rating: z.number().describe("The user rating of the location (out of 5)."),
    type: z.string().describe("The primary category of the place (e.g., restaurant, museum, park)."),
    geohash: z.string().describe("The geohash of the location's coordinates."),
    googleMapsUrl: z.string().url().describe("A URL to Google Maps for directions."),
});


export const discoverLocationTool = ai.defineTool(
    {
        name: 'discoverLocationTool',
        description: 'Discovers famous, real-world tourist attractions in a given city. It first checks a Firestore cache. If not found, it uses the Google Places API, then caches the results before returning them.',
        inputSchema: z.object({
            city: z.string().describe("The city to search for locations in, e.g., 'Salvador, Bahia, Brazil'"),
        }),
        outputSchema: z.array(PlaceSchema)
    },
    async (input) => {
        try {
            const cityKey = input.city.trim().toLowerCase().replace(/[^a-z0-9]/g, '_');
            const cacheRef = db.collection('locations').doc(cityKey);

            const cachedDoc = await cacheRef.get();
            if (cachedDoc.exists) {
                console.log(`Returning cached results for ${input.city}`);
                return cachedDoc.data()?.places || [];
            }

            console.log(`No cache for ${input.city}. Fetching from Google Places API.`);

            const apiKey = process.env.GOOGLE_PLACES_API_KEY;
            if (!apiKey) {
                throw new Error("GOOGLE_PLACES_API_KEY is not set in the environment.");
            }
            
            const searchQuery = `principais pontos turísticos em ${input.city}`;
            const searchUrl = `https://maps.googleapis.com/maps/api/place/textsearch/json?query=${encodeURIComponent(searchQuery)}&key=${apiKey}&language=pt-BR`;
            
            const searchResults: any = await fetcher(searchUrl);

            if (searchResults.status !== 'OK' || searchResults.results.length === 0) {
                throw new Error(`Could not find any tourist locations for ${input.city}`);
            }
            
            const places: z.infer<typeof PlaceSchema>[] = searchResults.results
                .filter((p: PlaceResult) => p.rating && p.user_ratings_total > 50)
                .slice(0, 5)
                .map((place: PlaceResult) => {
                    const { lat, lng } = place.geometry.location;
                    const geohash = Geohash.encode(lat, lng, 7);
                    return {
                        name: place.name,
                        address: place.formatted_address,
                        rating: place.rating,
                        type: place.types.find(t => !['point_of_interest', 'establishment'].includes(t)) || 'attraction',
                        geohash: geohash,
                        googleMapsUrl: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(place.name)}&query_place_id=${place.place_id}`
                    };
                });
                
            if (places.length === 0) {
                throw new Error(`Could not find any suitable tourist locations for ${input.city}`);
            }

            await cacheRef.set({
                city: input.city,
                places: places,
                updatedAt: new Date(),
            });
            console.log(`Saved ${places.length} places to cache for ${input.city}`);

            return places;
        } catch (error) {
            await logError(error as Error, { flow: 'discoverLocationTool', input });
            throw error;
        }
    }
);
