

'use server';

import { db } from '@/lib/firebase-admin';
import { logError } from './logging';
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { processReport } from "@/ai/flows/process-report";
import { generateArticle } from '@/ai/flows/generate-article';
import { getAuthenticatedUser } from '@/lib/get-authenticated-user';
import { getUserProfile } from './users';
import { sanitizeAndLinkify } from '@/lib/sanitize';
import { remoteConfig } from '@/lib/firebase-admin';


const ReportSchema = z.object({
  content: z.string().optional(),
  topic: z.string().optional(),
  location: z.string().optional(),
  category: z.string().min(3, "A categoria é obrigatória."),
  generationMode: z.enum(['ai', 'manual']),
}).refine(data => data.generationMode === 'ai' ? !!data.topic : !!data.content, {
    message: "O conteúdo ou o tópico é obrigatório.",
});

export async function createReport(formData: FormData) {
  const user = await getAuthenticatedUser();
   if (!user) {
    return { error: "Você precisa estar logado para postar." };
  }

  const parsed = ReportSchema.safeParse({
    content: formData.get("content"),
    topic: formData.get("topic"),
    location: formData.get("location"),
    category: formData.get("category"),
    generationMode: formData.get("generationMode"),
  });

  if (!parsed.success) {
    return { error: parsed.error.errors[0].message };
  }

  const { generationMode, topic, content, location, category } = parsed.data;

  try {
    const authorProfile = await getUserProfile(user.uid);
    const authorName = authorProfile?.name || 'Usuário Anônimo';
    const authorAvatar = authorProfile?.photos?.[0] || `https://i.pravatar.cc/150?u=${user.uid}`;
    const authorHandle = user.email || `@usuario_${user.uid.substring(0,5)}`;

    if (generationMode === 'ai' && topic) {
        // --- CTA Generation for Guides ---
        let callToAction: string | undefined = undefined;
        const userRoles = authorProfile?.roles || [];

        if (userRoles.includes('vendor')) {
            const productSnapshot = await db.collection('products')
                .where('sellerId', '==', user.uid)
                .where('category', '==', 'Tours')
                .limit(1)
                .get();
            
            if (!productSnapshot.empty) {
                const tourProduct = productSnapshot.docs[0];
                // In a real app, the locale would be dynamic
                const productUrl = `/pt/market/${tourProduct.id}`;
                callToAction = `\n\nGostou do que leu? Contrate ${authorName} para ser seu guia e conhecer este e outros lugares incríveis. [Clique aqui para ver o tour!](${productUrl})`;
            }
        }
        // --- End CTA Generation ---

        const result = await generateArticle({ topic, callToAction });
        console.log(`AI-generated article ${result.articleId} created.`);

    } else if (generationMode === 'manual' && content) {
        // User wrote the article, AI enhances it
        const processedData = await processReport({ 
            reportContent: content,
            location: location,
            category: category,
        });

        if (!processedData.isSafe) {
            return { error: `Conteúdo impróprio: ${processedData.reason}` };
        }

        await db.collection("reports").add({
          author: authorName,
          avatar: authorAvatar,
          handle: authorHandle,
          isVerified: false,
          corroborations: 0,
          comments: 0,
          createdAt: new Date(),
          originalContent: sanitizeAndLinkify(content),
          // Add the AI-generated data
          title: sanitizeAndLinkify(processedData.title),
          summary: sanitizeAndLinkify(processedData.summary),
          category: processedData.category,
          imageUrl: processedData.imageUrl,
        });
    } else {
        return { error: "Dados de formulário inválidos para o modo de geração selecionado." };
    }

    revalidatePath("/[lang]/journalism");
    return { success: true };
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : "Falha ao criar reportagem.";
    await logError(error as Error, { flow: 'createReport' });
    return { error: errorMessage };
  }
}

export async function getReports() {
    try {
        const template = await remoteConfig.getTemplate();
        const devModeParam = template.parameters.dev_mode_enabled;
        const isDevMode = devModeParam?.defaultValue?.value === 'true';

        if (isDevMode) {
            console.log("DEV MODE: Returning hardcoded reports for tourism page.");
            return [
                { id: 'report1', title: 'Festival de Verão de Salvador: Um Guia Completo', category: 'Cultura', createdAt: new Date().toISOString() },
                { id: 'report2', title: 'Novas ciclovias na Orla: O que muda para moradores e turistas', category: 'Cidade', createdAt: new Date().toISOString() }
            ];
        }
    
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
