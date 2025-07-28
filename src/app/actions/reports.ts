
"use server";

import { db } from "@/lib/firebase-admin";
import { revalidatePath } from "next/cache";
import { z } from "zod";

const ReportSchema = z.object({
  title: z.string().min(1, "O título é obrigatório."),
  content: z.string().min(1, "O conteúdo é obrigatório."),
  category: z.string().min(1, "A categoria é obrigatória."),
});

export async function createReport(formData: FormData) {
  const parsed = ReportSchema.safeParse({
    title: formData.get("title"),
    content: formData.get("content"),
    category: formData.get("category"),
  });

  if (!parsed.success) {
    return { error: parsed.error.errors[0].message };
  }

  try {
    const docRef = await db.collection("reports").add({
      ...parsed.data,
      // In a real app, author info would come from the logged-in user
      author: "Usuário Anônimo",
      avatar: `https://i.pravatar.cc/150?u=${Math.random()}`,
      handle: "@usuario_anonimo",
      isVerified: false,
      corroborations: 0,
      comments: 0,
      createdAt: new Date(),
    });
    revalidatePath("/[lang]/journalism");
    return { id: docRef.id };
  } catch (error) {
    console.error("Error creating report: ", error);
    return { error: "Falha ao criar reportagem." };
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
        console.error("Error getting reports: ", error);
        return [];
    }
}


export async function deleteReport(id: string) {
    try {
        await db.collection("reports").doc(id).delete();
        revalidatePath("/[lang]/journalism");
        return { success: true };
    } catch (error) {
        console.error("Error deleting report: ", error);
        return { error: "Falha ao deletar reportagem." };
    }
}
