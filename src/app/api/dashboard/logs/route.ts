
import { getErrors } from "@/app/actions/logging";
import { withApiKey } from "@/lib/api-auth";
import { NextResponse } from "next/server";

async function handler(req: Request) {
    if (req.method !== 'GET') {
        return NextResponse.json({ error: 'Method Not Allowed' }, { status: 405 });
    }
    
    try {
        const logs = await getErrors();
        return NextResponse.json(logs);
    } catch (error) {
        console.error("Error fetching logs:", error);
        return NextResponse.json({ error: "Failed to fetch logs" }, { status: 500 });
    }
}

export const GET = withApiKey(handler);
