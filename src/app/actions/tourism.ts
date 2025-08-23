
"use server";

import { discoverLocationTool } from "@/ai/tools/discovery";
import { logError } from './logging';
import { accessSecret } from '@/lib/secrets';

export async function getThingsToDo(city: string) {
    try {
        const places = await discoverLocationTool({ city });
        return { data: places };
    } catch (error) {
        await logError(error as Error, { flow: 'getThingsToDo', city });
        if (error instanceof Error) {
            return { error: error.message };
        }
        return { error: "An unknown error occurred while fetching suggestions." };
    }
}


export async function getPlaceDetails(placeId: string) {
    if (!placeId) {
        return { error: "Place ID is required." };
    }
    
    try {
        const apiKey = await accessSecret(process.env.GOOGLE_PLACES_API_KEY_NAME || 'GOOGLE_PLACES_API_KEY');
        if (!apiKey) {
            throw new Error("GOOGLE_PLACES_API_KEY is not set.");
        }
        
        const fields = "name,rating,formatted_address,formatted_phone_number,international_phone_number,opening_hours,website,photo,review,url,user_ratings_total,place_id,type";
        const url = `https://maps.googleapis.com/maps/api/place/details/json?place_id=${placeId}&fields=${fields}&key=${apiKey}&language=pt-BR`;
        
        const { default: fetch } = await import('node-fetch');
        const response = await fetch(url);
        const data: any = await response.json();

        if (data.status !== 'OK') {
            throw new Error(data.error_message || `Failed to fetch place details: ${data.status}`);
        }

        const place = data.result;

        // Process photos to get usable URLs
        if (place.photos && place.photos.length > 0) {
            place.photos = place.photos.slice(0, 5).map((photo: any) => {
                return `https://maps.googleapis.com/maps/api/place/photo?maxwidth=800&photoreference=${photo.photo_reference}&key=${apiKey}`;
            });
        }

        return { data: place };
    } catch (error) {
        await logError(error as Error, { flow: 'getPlaceDetails', placeId });
        if (error instanceof Error) {
            return { error: error.message };
        }
        return { error: "An unknown error occurred while fetching place details." };
    }
}
