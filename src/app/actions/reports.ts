
"use server";

import { db } from '@/lib/firebase-admin';
import { logError } from './logging';
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { processReport } from "@/ai/flows/process-report";
import { generateArticle } from '@/ai/flows/generate-article';


const ReportSchema = z.object({
  content: z.string().min(20, "A reportagem deve ter pelo menos 20 caracteres."),
  location: z.string().optional(),
  category: z.string().min(3, "A categoria é obrigatória."),
});

export async function createReport(formData: FormData) {
  const parsed = ReportSchema.safeParse({
    content: formData.get("content"),
    location: formData.get("location"),
    category: formData.get("category"),
  });

  if (!parsed.success) {
    return { error: parsed.error.errors[0].message };
  }

  try {
    // Call the Genkit flow to process the report
    const processedData = await processReport({ 
        reportContent: parsed.data.content,
        location: parsed.data.location,
        category: parsed.data.category,
    });

    if (!processedData.isSafe) {
        return { error: `Conteúdo impróprio: ${processedData.reason}` };
    }

    const docRef = await db.collection("reports").add({
      // In a real app, author info would come from the logged-in user
      author: "Usuário Anônimo",
      avatar: `https://i.pravatar.cc/150?u=${Math.random()}`,
      handle: "@usuario_anonimo",
      isVerified: false,
      corroborations: 0,
      comments: 0,
      createdAt: new Date(),
      originalContent: parsed.data.content,
      // Add the AI-generated data
      title: processedData.title,
      summary: processedData.summary,
      category: processedData.category,
      imageUrl: processedData.imageUrl,
    });
    revalidatePath("/[lang]/journalism");
    return { id: docRef.id };
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : "Falha ao criar reportagem.";
    await logError(error as Error, { flow: 'createReport' });
    return { error: errorMessage };
  }
}

export async function getReports() {
    try {
        const snapshot = await db.collection("reports").orderBy("createdAt", "desc").get();
        if (snapshot.empty) {
            return [];
        }
        return snapshot.docs.map(doc => {
            const data = doc.data();
            return {
                id: doc.id,
                ...data,
                // Convert timestamp to a serializable format (ISO string)
                createdAt: data.createdAt.toDate().toISOString(),
            }
        });
    } catch (error) {
        await logError(error as Error, { flow: 'getReports' });
        return [];
    }
}


export async function deleteReport(id: string) {
    try {
        await db.collection("reports").doc(id).delete();
        revalidatePath("/[lang]/journalism");
        return { success: true };
    } catch (error) {
        await logError(error as Error, { flow: 'deleteReport', reportId: id });
        return { error: "Falha ao deletar reportagem." };
    }
}
