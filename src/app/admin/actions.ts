"use server";

import { moderateContent, ModerateContentOutput } from "@/ai/flows/moderate-content";
import { z } from "zod";

const schema = z.object({
  content: z.string().min(1, "O conteúdo não pode estar vazio."),
});

type State = {
  result: ModerateContentOutput | null;
  error: string | null;
}

export async function handleModerateContent(prevState: State, formData: FormData): Promise<State> {
  try {
    const parsed = schema.safeParse({
      content: formData.get("content"),
    });

    if (!parsed.success) {
      return { result: null, error: parsed.error.errors[0].message };
    }

    const moderationResult = await moderateContent({ text: parsed.data.content });
    
    return { result: moderationResult, error: null };
  } catch (e) {
    console.error(e);
    const errorMessage = e instanceof Error ? e.message : "Ocorreu um erro inesperado.";
    return { result: null, error: `Erro ao moderar conteúdo: ${errorMessage}` };
  }
}
