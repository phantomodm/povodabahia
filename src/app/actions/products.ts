
"use server";

import { db } from "@/lib/firebase-admin";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { processProduct } from "@/ai/flows/process-product";

const ProductSchema = z.object({
  name: z.string().min(3, "O nome do produto deve ter pelo menos 3 caracteres."),
  description: z.string().min(10, "A descrição deve ter pelo menos 10 caracteres."),
  price: z.coerce.number().positive("O preço deve ser um número positivo."),
});

export async function createProduct(formData: FormData) {
  const parsed = ProductSchema.safeParse({
    name: formData.get("name"),
    description: formData.get("description"),
    price: formData.get("price"),
  });

  if (!parsed.success) {
    return { error: parsed.error.errors[0].message };
  }

  try {
    const processedData = await processProduct(parsed.data);

    // Define default variants
    const sizes = ['P', 'M', 'G', 'GG'];
    const variants = sizes.map(size => ({
      size: size,
      price: parsed.data.price, // Use the base price for all variants for now
      inventory: 20, // Default stock
      sku: `${parsed.data.name.toUpperCase().substring(0, 3)}-${size}`
    }));


    const docRef = await db.collection("products").add({
      ...parsed.data,
      // In a real app, author info would come from the logged-in user
      seller: "Artesanato da Ilha",
      createdAt: new Date(),
      // Add the AI-generated data
      description: processedData.enhancedDescription,
      category: processedData.category,
      imageUrl: processedData.imageUrl,
      // Add the structured variants
      variants: variants,
    });
    revalidatePath("/[lang]/market");
    return { id: docRef.id };
  } catch (error) {
    console.error("Error creating product: ", error);
    const errorMessage = error instanceof Error ? error.message : "Falha ao criar produto.";
    return { error: errorMessage };
  }
}

export async function getProducts() {
    try {
        const snapshot = await db.collection("products").orderBy("createdAt", "desc").get();
        if (snapshot.empty) {
            return [];
        }
        return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    } catch (error) {
        console.error("Error getting products: ", error);
        return [];
    }
}


export async function deleteProduct(id: string) {
    try {
        await db.collection("products").doc(id).delete();
        revalidatePath("/[lang]/market");
        return { success: true };
    } catch (error) {
        console.error("Error deleting product: ", error);
        return { error: "Falha ao deletar produto." };
    }
}
