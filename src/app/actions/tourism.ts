
"use server";

import { discoverThingsToDoTool } from "@/ai/tools/discovery";

export async function getThingsToDo(city: string) {
    try {
        const places = await discoverThingsToDoTool({ city });
        return { data: places };
    } catch (error) {
        console.error("Error getting things to do:", error);
        if (error instanceof Error) {
            return { error: error.message };
        }
        return { error: "An unknown error occurred while fetching suggestions." };
    }
}
