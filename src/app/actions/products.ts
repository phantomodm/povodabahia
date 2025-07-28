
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

    // Define a more complex options and variants structure
    const options = [
      { name: "Size", values: ["P", "M", "G", "GG"] },
      { name: "Color", values: ["#F5F5DC", "#E47A2E", "#4CAF50", "#212121"] }
    ];

    const variants: any[] = [];
    options[0].values.forEach(size => {
        options[1].values.forEach(color => {
            variants.push({
                // In a real scenario, price and inventory could vary
                price: parsed.data.price, 
                inventory: Math.floor(Math.random() * 20) + 5, // Random stock
                sku: `${parsed.data.name.toUpperCase().substring(0,3)}-${size}-${color.replace('#','')}`,
                options: {
                  Size: size,
                  Color: color
                }
            })
        })
    });


    const docRef = await db.collection("products").add({
      ...parsed.data,
      // In a real app, author info would come from the logged-in user
      seller: "Artesanato da Ilha",
      createdAt: new Date(),
      // Add the AI-generated data
      description: processedData.enhancedDescription,
      category: processedData.category,
      imageUrl: processedData.imageUrl,
      // Add the structured options and variants
      options: options,
      variants: variants,
      // Add pricing incentive fields
      onSale: false,
      salePrice: null,
      saleDateStart: null,
      saleDateEnd: null,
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
