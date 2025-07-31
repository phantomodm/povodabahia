
"use server";

import { discoverLocationTool } from "@/ai/tools/discovery";

export async function getThingsToDo(city: string) {
    try {
        // discoverLocationTool returns a single best place.
        // We'll return it in an array to match the expected format for the component.
        const place = await discoverLocationTool({ city });
        return { data: [place] };
    } catch (error) {
        console.error("Error getting things to do:", error);
        if (error instanceof Error) {
            return { error: error.message };
        }
        return { error: "An unknown error occurred while fetching suggestions." };
    }
}
