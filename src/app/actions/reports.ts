
"use server";

import 'dotenv/config';
import admin from 'firebase-admin';
import { getApps } from 'firebase-admin/app';
import { logError } from './logging';

if (!getApps().length) {
  const serviceAccount = process.env.FIREBASE_SERVICE_ACCOUNT;
  if (serviceAccount) {
    admin.initializeApp({
      credential: admin.credential.cert(JSON.parse(serviceAccount)),
    });
  } else {
    admin.initializeApp();
  }
}
const db = admin.firestore();


import { revalidatePath } from "next/cache";
import { z } from "zod";
import { processReport } from "@/ai/flows/process-report";

const ReportSchema = z.object({
  content: z.string().min(20, "A reportagem deve ter pelo menos 20 caracteres."),
});

export async function createReport(formData: FormData) {
  const parsed = ReportSchema.safeParse({
    content: formData.get("content"),
  });

  if (!parsed.success) {
    return { error: parsed.error.errors[0].message };
  }

  try {
    // Call the Genkit flow to process the report
    const processedData = await processReport({ reportContent: parsed.data.content });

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
        return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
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
