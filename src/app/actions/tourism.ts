
"use server";

import { discoverLocationTool } from "@/ai/tools/discovery";
import { logError } from './logging';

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
