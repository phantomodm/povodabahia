

'use server';

import { getAuthenticatedUser } from '@/lib/get-authenticated-user';
import { db } from '@/lib/firebase-admin';
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { processProduct } from "@/ai/flows/process-product";
import { FieldValue } from "firebase-admin/firestore";
import { getUserProfile } from './users';
import { logError } from './logging';
import { sanitizeAndLinkify } from '@/lib/sanitize';

const ProductSchema = z.object({
  name: z.string().min(3, "O nome do produto deve ter pelo menos 3 caracteres."),
  description: z.string().min(10, "A descrição deve ter pelo menos 10 caracteres."),
  price: z.coerce.number().positive("O preço deve ser um número positivo."),
  geohash: z.string().optional(),
});

function generateInitialVariants(options: { name: string, values: string[] }[], basePrice: number) {
    if (!options || options.length === 0) {
        // If there are no options, create a single default variant
        return [{
            options: { default: 'default' },
            price: basePrice,
            inventory: Math.floor(Math.random() * 20) + 10, // Random stock
            sku: `DEFAULT-${Math.random().toString(36).substring(2, 8).toUpperCase()}`
        }];
    }

    let combinations: Record<string, string>[] = [{}];

    for (const option of options) {
        const newCombinations: Record<string, string>[] = [];
        for (const combination of combinations) {
            for (const value of option.values) {
                newCombinations.push({
                    ...combination,
                    [option.name]: value
                });
            }
        }
        combinations = newCombinations;
    }
    
    // Add price, sku, inventory to each variant combination
    return combinations.map(combo => {
        const sku = Object.values(combo).map((v: any) => v.substring(0, 3)).join('-').toUpperCase();
        return {
            options: combo,
            price: basePrice,
            inventory: Math.floor(Math.random() * 20) + 10,
            sku: `${sku}-${Math.random().toString(36).substring(2, 5)}`
        }
    });
}


export async function createProduct(formData: FormData) {
  const parsed = ProductSchema.safeParse({
    name: formData.get("name"),
    description: formData.get("description"),
    price: formData.get("price"),
    geohash: formData.get("geohash")
  });

  if (!parsed.success) {
    return { error: parsed.error.errors[0].message };
  }

  const user = await getAuthenticatedUser();
  if (!user) {
      return { error: "Usuário não autenticado." };
  }
  const sellerId = user.uid;
  const sellerProfile = await getUserProfile(sellerId);
  const sellerName = sellerProfile?.name || "Vendedor Anônimo";

  try {
    const processedData = await processProduct({ ...parsed.data, sellerId });

    // Hardcoded options for new products as a starting point.
    const options = [
      { name: "Size", presentation: "radio", values: ["P", "M", "G", "GG"] },
      { name: "Color", presentation: "color-swatch", values: ["#F5F5DC", "#E47A2E", "#4CAF50", "#212121"] }
    ];

    const variants = generateInitialVariants(options, parsed.data.price);
    
    // Find the category document to link by ID
    const categoryQuery = await db.collection('categories').where('name', '==', processedData.category).limit(1).get();
    const categoryId = categoryQuery.empty ? null : categoryQuery.docs[0].id;


    const docRef = await db.collection("products").add({
      ...parsed.data,
      name: sanitizeAndLinkify(parsed.data.name),
      seller: sellerName,
      sellerId: sellerId,
      sellerStripeAccountId: "acct_1PQ6Q1RqyWJ3s2vP",
      createdAt: new Date(),
      description: sanitizeAndLinkify(processedData.enhancedDescription),
      categoryName: processedData.category,
      categoryId: categoryId,
      imageUrl: processedData.imageUrl,
      options: options,
      variants: variants,
      onSale: false,
      salePrice: null,
      saleDateStart: null,
      saleDateEnd: null,
      ratingCount: 0,
      averageRating: 0,
      metadata: {},
      geohash: parsed.data.geohash, // Store geohash for location filtering
    });
    
    revalidatePath("/[lang]/market");
    revalidatePath("/[lang]/seller/products");
    return { id: docRef.id };
  } catch (error) {
    console.error("Error creating product: ", error);
    const errorMessage = error instanceof Error ? error.message : "Falha ao criar produto.";
    await logError(error as Error, {
      flow: 'createProduct',
      productName: parsed.data.name,
      sellerId: sellerId,
    });
    return { error: errorMessage };
  }
}

export async function updateProduct(productId: string, formData: FormData) {
    const user = await getAuthenticatedUser();
    if (!user) {
        return { error: 'Usuário não autenticado.' };
    }
    
    const jsonParser = (str: string | null | undefined, ctx: z.RefinementCtx) => {
        if (!str) return [];
        try {
            return JSON.parse(str);
        } catch (e) {
            ctx.addIssue({ code: 'custom', message: 'JSON inválido.' });
            return z.NEVER;
        }
    };
    
    const UpdateProductSchema = z.object({
        name: z.string().min(3, "O nome do produto deve ter pelo menos 3 caracteres."),
        description: z.string().min(10, "A descrição deve ter pelo menos 10 caracteres."),
        price: z.coerce.number().positive("O preço deve ser um número positivo."),
        categoryId: z.string().min(1, "A categoria é obrigatória."), // Changed from category to categoryId
        options: z.string().transform(jsonParser),
        variants: z.string().transform(jsonParser),
    });

    const parsed = UpdateProductSchema.safeParse({
        name: formData.get("name"),
        description: formData.get("description"),
        price: formData.get("price"),
        categoryId: formData.get("categoryId"),
        options: formData.get("options"),
        variants: formData.get("variants"),
    });

    if (!parsed.success) {
        return { error: parsed.error.errors[0].message };
    }

    try {
        const productRef = db.collection('products').doc(productId);
        const productDoc = await productRef.get();
        if (!productDoc.exists || productDoc.data()?.sellerId !== user.uid) {
            return { error: "Produto não encontrado ou você não tem permissão para editá-lo." };
        }

        const { name, description, price, categoryId, options, variants } = parsed.data;
        
        // Fetch category name for denormalization
        const categoryDoc = await db.collection('categories').doc(categoryId).get();
        const categoryName = categoryDoc.exists ? categoryDoc.data()?.name : null;
        
        await productRef.update({
            name,
            description,
            price,
            categoryId,
            categoryName,
            options,
            variants,
            updatedAt: FieldValue.serverTimestamp()
        });
        
        revalidatePath(`/[lang]/seller/products/${productId}/edit`);
        revalidatePath(`/[lang]/seller/products`);
        revalidatePath(`/[lang]/market/${productId}`);

        return { success: true };

    } catch (error) {
        const errorMessage = error instanceof Error ? error.message : "Falha ao atualizar o produto.";
        await logError(error as Error, {
            flow: 'updateProduct',
            productId,
            userId: user.uid
        });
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
        await logError(error as Error, { flow: 'getProducts' });
        return [];
    }
}

export async function getCategories() {
    try {
        const snapshot = await db.collection("categories").orderBy("name").get();
        if (snapshot.empty) {
            return [];
        }
        return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    } catch (error) {
        await logError(error as Error, { flow: 'getCategories' });
        return [];
    }
}


export async function deleteProduct(id: string) {
    try {
        await db.collection("products").doc(id).delete();
        revalidatePath("/[lang]/market");
        revalidatePath("/[lang]/seller/products");
        return { success: true };
    } catch (error) {
        await logError(error as Error, { flow: 'deleteProduct', productId: id });
        return { error: "Falha ao deletar produto." };
    }
}


const BulkProductSchema = z.object({
  id: z.string().optional(),
  name: z.string().optional(),
  price: z.coerce.number().optional(),
  description: z.string().optional(),
  category: z.string().optional(),
  imageUrl: z.string().url().optional(),
  _action: z.enum(['create', 'update', 'delete']).optional(),
});

const BulkUpdateSchema = z.array(BulkProductSchema);

export async function bulkUpdateProducts(products: z.infer<typeof BulkUpdateSchema>) {
  const parsed = BulkUpdateSchema.safeParse(products);

  if (!parsed.success) {
    console.error("Bulk update validation error:", parsed.error.flatten());
    return { error: `Erro de validação nos dados enviados: ${parsed.error.errors[0].message}` };
  }
  
  const user = await getAuthenticatedUser();
  if (!user) {
    return { error: "Usuário não autenticado." };
  }
  const sellerId = user.uid;
  const sellerProfile = await getUserProfile(sellerId);
  const sellerName = sellerProfile?.name || "Vendedor Anônimo";


  const batch = db.batch();
  let createdCount = 0;
  let updatedCount = 0;
  let deletedCount = 0;

  try {
    for (const product of parsed.data) {
      const { id, _action, ...productData } = product;

      // Use a specific action or infer from ID presence
      const action = _action || (id ? 'update' : 'create');

      if (action === 'delete' && id) {
        const docRef = db.collection("products").doc(id);
        batch.delete(docRef);
        deletedCount++;
      } else if (action === 'update' && id) {
        const docRef = db.collection("products").doc(id);
        const cleanData = Object.fromEntries(Object.entries(productData).filter(([_, v]) => v !== undefined && v !== null && v !== ''));
        if (Object.keys(cleanData).length > 0) {
           batch.update(docRef, cleanData);
           updatedCount++;
        }
      } else if (action === 'create' && productData.name && productData.price) {
        const docRef = db.collection("products").doc();
        batch.set(docRef, {
            ...productData,
            name: sanitizeAndLinkify(productData.name),
            description: sanitizeAndLinkify(productData.description),
            sellerId: sellerId,
            seller: sellerName,
            sellerStripeAccountId: "acct_1PQ6Q1RqyWJ3s2vP", // Placeholder
            createdAt: FieldValue.serverTimestamp(),
            ratingCount: 0,
            averageRating: 0,
        });
        createdCount++;
      }
    }

    await batch.commit();
    revalidatePath("/[lang]/market");
    revalidatePath("/[lang]/seller/products");
    return { success: true, created: createdCount, updated: updatedCount, deleted: deletedCount };

  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : "Falha ao processar o arquivo CSV.";
    await logError(error as Error, {
        flow: 'bulkUpdateProducts',
        sellerId,
    });
    return { error: errorMessage };
  }
}

export async function updateSale(formData: FormData) {
  const productId = formData.get('productId') as string;
  const salePriceStr = formData.get('salePrice') as string;
  const saleDateStartStr = formData.get('saleDateStart') as string;
  const saleDateEndStr = formData.get('saleDateEnd') as string;

  if (!productId) {
    return { error: "ID do produto é obrigatório." };
  }

  const salePrice = salePriceStr ? parseFloat(salePriceStr) : null;
  const saleDateStart = saleDateStartStr ? new Date(saleDateStartStr) : null;
  const saleDateEnd = saleDateEndStr ? new Date(saleDateEndStr) : null;

  try {
    const productRef = db.collection("products").doc(productId);

    if (salePrice && salePrice > 0) {
        // Set or update a sale
        const productDoc = await productRef.get();
        const productData = productDoc.data();
        if (!productData) {
            return { error: "Produto não encontrado." };
        }
        if (salePrice >= productData.price) {
            return { error: "O preço de promoção deve ser menor que o preço original." };
        }
        if (saleDateStart && saleDateEnd && saleDateStart > saleDateEnd) {
            return { error: "A data de início não pode ser posterior à data de término." };
        }

        await productRef.update({
            onSale: true,
            salePrice: salePrice,
            saleDateStart: saleDateStart,
            saleDateEnd: saleDateEnd,
        });
    } else {
        // Remove the sale by passing an empty salePrice
        await productRef.update({
            onSale: false,
            salePrice: null,
            saleDateStart: null,
            saleDateEnd: null,
        });
    }

    revalidatePath(`/[lang]/market/${productId}`);
    revalidatePath("/[lang]/market");
    revalidatePath("/[lang]/seller/settings");
    
    return { success: true };
  } catch (error) {
    await logError(error as Error, {
        flow: 'updateSale',
        productId,
    });
    return { error: "Falha ao atualizar a promoção." };
  }
}
