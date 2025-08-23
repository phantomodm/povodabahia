
import { getAppStatistics } from "@/app/actions/stats";
import { withApiKey } from "@/lib/api-auth";
import { NextResponse } from "next/server";

async function handler(req: Request) {
    if (req.method !== 'GET') {
        return NextResponse.json({ error: 'Method Not Allowed' }, { status: 405 });
    }
    
    try {
        const stats = await getAppStatistics();
        return NextResponse.json(stats);
    } catch (error) {
        console.error("Error fetching app statistics:", error);
        return NextResponse.json({ error: "Failed to fetch statistics" }, { status: 500 });
    }
}

export const GET = withApiKey(handler);
