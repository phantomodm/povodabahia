
import { getAllUsers } from "@/app/actions/users";
import { withApiKey } from "@/lib/api-auth";
import { NextResponse } from "next/server";

async function handler(req: Request) {
    if (req.method !== 'GET') {
        return NextResponse.json({ error: 'Method Not Allowed' }, { status: 405 });
    }
    
    try {
        const { data, error } = await getAllUsers();
        if (error) {
            return NextResponse.json({ error }, { status: 500 });
        }
        return NextResponse.json(data);
    } catch (error) {
        console.error("Error fetching users:", error);
        return NextResponse.json({ error: "Failed to fetch users" }, { status: 500 });
    }
}

export const GET = withApiKey(handler);

