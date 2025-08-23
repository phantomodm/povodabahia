
import { getProducts, createProduct } from "@/app/actions/products";
import { withApiKey } from "@/lib/api-auth";
import { getAuthenticatedUser } from "@/lib/get-authenticated-user";
import { NextResponse } from "next/server";
import { z } from "zod";

/**
 * Handles GET requests to fetch all products.
 */
async function handleGet(req: Request) {
    try {
        const products = await getProducts();
        return NextResponse.json(products);
    } catch (error) {
        console.error("Error fetching products:", error);
        return NextResponse.json({ error: "Failed to fetch products" }, { status: 500 });
    }
}

const ProductCreateSchema = z.object({
  name: z.string().min(3),
  description: z.string().min(10),
  price: z.number().positive(),
  sellerId: z.string().min(1, "A sellerId is required to create a product."),
});


/**
 * Handles POST requests to create a new product.
 * This endpoint requires a sellerId in the body to associate the product.
 */
async function handlePost(req: Request) {
    try {
        const body = await req.json();
        const parsed = ProductCreateSchema.safeParse(body);

        if (!parsed.success) {
            return NextResponse.json({ error: "Invalid product data", details: parsed.error.flatten() }, { status: 400 });
        }
        
        const { name, description, price } = parsed.data;

        // The createProduct action is designed to work with FormData.
        // We can simulate this structure.
        const formData = new FormData();
        formData.append('name', name);
        formData.append('description', description);
        formData.append('price', String(price));
        
        // The underlying AI flow `processProduct` requires a sellerId.
        const result = await processProduct({ name, description, sellerId: parsed.data.sellerId });

        // This is a simplified version of the `createProduct` action logic for an API context.
        const { db } = await import("@/lib/firebase-admin");
        const { getUserProfile } = await import("@/app/actions/users");
        const sellerProfile = await getUserProfile(parsed.data.sellerId);
        
        const docRef = await db.collection("products").add({
            name,
            description: result.enhancedDescription,
            category: result.category,
            imageUrl: result.imageUrl,
            price: price,
            seller: sellerProfile?.name || "Vendedor Anônimo",
            sellerId: parsed.data.sellerId,
            createdAt: new Date(),
            ratingCount: 0,
            averageRating: 0,
        });

        return NextResponse.json({ success: true, productId: docRef.id }, { status: 201 });

    } catch (error) {
        console.error("Error creating product:", error);
        const errorMessage = error instanceof Error ? error.message : "Internal Server Error";
        return NextResponse.json({ error: "Failed to create product", details: errorMessage }, { status: 500 });
    }
}


async function handler(req: Request) {
    if (req.method === 'GET') {
        return handleGet(req);
    } else if (req.method === 'POST') {
        return handlePost(req);
    } else {
        return NextResponse.json({ error: 'Method Not Allowed' }, { status: 405 });
    }
}

// Protect both GET and POST with the API key
export const GET = withApiKey(handler);
export const POST = withApiKey(handler);
