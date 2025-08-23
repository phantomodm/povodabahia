
import { withApiKey } from "@/lib/api-auth";
import { db } from "@/lib/firebase-admin";
import { NextResponse } from "next/server";

interface RouteParams {
    params: {
        productId: string;
    }
}

/**
 * Handles GET requests to fetch a single product by its ID.
 */
async function handleGet(req: Request, { params }: RouteParams) {
    try {
        const { productId } = params;
        const docRef = db.collection("products").doc(productId);
        const docSnap = await docRef.get();

        if (!docSnap.exists) {
            return NextResponse.json({ error: "Product not found" }, { status: 404 });
        }

        return NextResponse.json({ id: docSnap.id, ...docSnap.data() });
    } catch (error) {
        console.error(`Error fetching product ${params.productId}:`, error);
        return NextResponse.json({ error: "Failed to fetch product" }, { status: 500 });
    }
}

/**
 * Handles PUT requests to update a product.
 */
async function handlePut(req: Request, { params }: RouteParams) {
    try {
        const { productId } = params;
        const body = await req.json();
        
        // In a real app, you would validate the body against a schema (e.g., using Zod)
        
        const docRef = db.collection("products").doc(productId);
        await docRef.update(body);

        return NextResponse.json({ success: true, productId });

    } catch (error) {
        console.error(`Error updating product ${params.productId}:`, error);
        return NextResponse.json({ error: "Failed to update product" }, { status: 500 });
    }
}

/**
 * Handles DELETE requests to remove a product.
 */
async function handleDelete(req: Request, { params }: RouteParams) {
     try {
        const { productId } = params;
        await db.collection("products").doc(productId).delete();
        return NextResponse.json({ success: true, message: `Product ${productId} deleted.` });
    } catch (error) {
        console.error(`Error deleting product ${params.productId}:`, error);
        return NextResponse.json({ error: "Failed to delete product" }, { status: 500 });
    }
}


export const GET = withApiKey(handleGet);
export const PUT = withApiKey(handlePut);
export const DELETE = withApiKey(handleDelete);
