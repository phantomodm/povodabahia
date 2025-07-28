
"use server";

import { db } from "@/lib/firebase-admin";
import { revalidatePath } from "next/cache";
import { z } from "zod";

const QuestionSchema = z.object({
  title: z.string().min(10, "O título precisa ter pelo menos 10 caracteres."),
  category: z.string().min(3, "A categoria precisa ter pelo menos 3 caracteres."),
});

export async function createQuestion(formData: FormData) {
  const parsed = QuestionSchema.safeParse({
    title: formData.get("title"),
    category: formData.get("category"),
  });

  if (!parsed.success) {
    return { error: parsed.error.errors[0].message };
  }

  try {
    const docRef = await db.collection("questions").add({
      ...parsed.data,
      // In a real app, author info would come from the logged-in user
      author: "Usuário Anônimo",
      answers: 0,
      createdAt: new Date(),
    });
    revalidatePath("/[lang]/forum");
    return { id: docRef.id };
  } catch (error) {
    console.error("Error creating question: ", error);
    return { error: "Falha ao criar pergunta." };
  }
}

export async function getQuestions() {
    try {
        const snapshot = await db.collection("questions").orderBy("createdAt", "desc").get();
        if (snapshot.empty) {
            return [];
        }
        return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    } catch (error) {
        console.error("Error getting questions: ", error);
        return [];
    }
}
