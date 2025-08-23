

"use server";

import { db } from '@/lib/firebase-admin';
import { logError } from './logging';
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { FieldValue } from "firebase-admin/firestore";
import { moderateContent } from '@/ai/flows/moderate-content';
import { remoteConfig } from '@/lib/firebase-admin';

const QuestionSchema = z.object({
  title: z.string().min(10, "O título precisa ter pelo menos 10 caracteres."),
  category: z.string().min(3, "A categoria precisa ter pelo menos 3 caracteres."),
  content: z.string().optional(),
  geohash: z.string().optional(),
});

export async function createQuestion(formData: FormData) {
  const parsed = QuestionSchema.safeParse({
    title: formData.get("title"),
    category: formData.get("category"),
    content: formData.get("content"),
    geohash: formData.get("geohash"),
  });

  if (!parsed.success) {
    return { error: parsed.error.errors[0].message };
  }

  try {
    const fullText = `${parsed.data.title} ${parsed.data.content || ''}`;
    const moderationResult = await moderateContent({ text: fullText });
    if (!moderationResult.isSafe) {
        return { error: `Conteúdo impróprio: ${moderationResult.reason}` };
    }

    const docRef = await db.collection("questions").add({
      ...parsed.data,
      // In a real app, author info would come from the logged-in user
      author: "Usuário Anônimo",
      authorAvatar: `https://i.pravatar.cc/150?u=${Math.random()}`,
      answers: 0,
      createdAt: new Date(),
    });
    revalidatePath("/[lang]/forum");
    return { id: docRef.id };
  } catch (error) {
    await logError(error as Error, {
        flow: 'createQuestion',
        data: parsed.data,
    });
    return { error: "Falha ao criar pergunta." };
  }
}

export async function getQuestions(geohash?: string) {
    const config = await remoteConfig.getTemplate();
    const devModeParam = config.parameters.dev_mode_enabled;
    const isDevMode = devModeParam?.defaultValue?.value === 'true';

    if (isDevMode) {
        console.log("DEV MODE: Returning hardcoded questions for tourism page.");
        return [
            { id: 'q1', title: 'Onde comer a melhor moqueca perto do Pelourinho?', author: 'Ana B.', answers: 12, createdAt: new Date().toISOString() },
            { id: 'q2', title: 'Dicas de segurança para o Carnaval 2025?', author: 'Marcos V.', answers: 45, createdAt: new Date().toISOString() }
        ];
    }
    
    try {
        let query: FirebaseFirestore.Query<FirebaseFirestore.DocumentData> = db.collection("questions");

        if (geohash) {
            // Basic geohash query, for a real app a more complex radius query would be needed.
            // This filters for an exact match on the geohash prefix.
            query = query.where("geohash", "==", geohash);
        }
        
        const snapshot = await query.orderBy("createdAt", "desc").get();
        
        if (snapshot.empty) {
            return [];
        }
        return snapshot.docs.map(doc => {
            const data = doc.data();
            return { 
                id: doc.id, 
                ...data,
                createdAt: data.createdAt.toDate().toISOString(),
            }
        });
    } catch (error) {
        await logError(error as Error, { flow: 'getQuestions', geohash });
        return [];
    }
}


export async function getQuestionById(id: string) {
    try {
        const questionRef = db.collection("questions").doc(id);
        const questionSnap = await questionRef.get();

        if (!questionSnap.exists) {
            return null;
        }

        const answersSnap = await questionRef.collection("answers").orderBy("createdAt", "asc").get();
        
        const answers = await Promise.all(answersSnap.docs.map(async (answerDoc) => {
            const commentsSnap = await answerDoc.ref.collection("comments").orderBy("createdAt", "asc").get();
            const comments = commentsSnap.docs.map(doc => ({ id: doc.id, ...doc.data() }));
            return {
                id: answerDoc.id,
                ...answerDoc.data(),
                comments: comments
            };
        }));

        return {
            id: questionSnap.id,
            ...questionSnap.data(),
            answers: answers
        };

    } catch (error) {
        await logError(error as Error, { flow: 'getQuestionById', questionId: id });
        return null;
    }
}


const AnswerSchema = z.object({
    questionId: z.string().min(1),
    answerContent: z.string().min(10, "A resposta precisa ter pelo menos 10 caracteres."),
});


export async function createAnswer(formData: FormData) {
    const parsed = AnswerSchema.safeParse({
        questionId: formData.get("questionId"),
        answerContent: formData.get("answerContent"),
    });

    if (!parsed.success) {
        return { error: parsed.error.errors[0].message };
    }
    
    const { questionId, answerContent } = parsed.data;

    try {
        const questionRef = db.collection("questions").doc(questionId);

        await db.runTransaction(async (transaction) => {
            const questionDoc = await transaction.get(questionRef);
            if (!questionDoc.exists) {
                throw new Error("A pergunta não existe!");
            }

            const newAnswerRef = questionRef.collection("answers").doc();
            transaction.set(newAnswerRef, {
                content: answerContent,
                author: "Usuário Anônimo",
                authorAvatar: `https://i.pravatar.cc/150?u=${Math.random()}`,
                createdAt: new Date(),
                upvotes: 0,
                downvotes: 0,
                commentsCount: 0,
            });

            transaction.update(questionRef, { answers: FieldValue.increment(1) });
        });

        revalidatePath(`/[lang]/forum/${questionId}`);
        return { success: true };

    } catch (error) {
        await logError(error as Error, {
            flow: 'createAnswer',
            questionId,
        });
        return { error: "Falha ao publicar resposta." };
    }
}

const VoteSchema = z.object({
  questionId: z.string().min(1),
  answerId: z.string().min(1),
});

async function handleVote(formData: FormData, voteType: 'upvotes' | 'downvotes') {
  const parsed = VoteSchema.safeParse({
    questionId: formData.get("questionId"),
    answerId: formData.get("answerId"),
  });

  if (!parsed.success) {
    return { error: "ID da pergunta ou resposta inválido." };
  }

  const { questionId, answerId } = parsed.data;

  try {
    const answerRef = db.collection("questions").doc(questionId).collection("answers").doc(answerId);
    await answerRef.update({
      [voteType]: FieldValue.increment(1)
    });
    revalidatePath(`/[lang]/forum/${questionId}`);
    return { success: true };
  } catch (error) {
    await logError(error as Error, {
        flow: 'handleVote',
        voteType,
        questionId,
        answerId,
    });
    return { error: `Falha ao registrar voto.` };
  }
}

export async function upvoteAnswer(formData: FormData) {
  return handleVote(formData, 'upvotes');
}

export async function downvoteAnswer(formData: FormData) {
  return handleVote(formData, 'downvotes');
}


const CommentOnAnswerSchema = z.object({
    questionId: z.string().min(1),
    answerId: z.string().min(1),
    commentContent: z.string().min(1, "O comentário não pode estar vazio."),
});


export async function createCommentOnAnswer(formData: FormData) {
    const parsed = CommentOnAnswerSchema.safeParse({
        questionId: formData.get("questionId"),
        answerId: formData.get("answerId"),
        commentContent: formData.get("commentContent"),
    });

    if (!parsed.success) {
        return { error: parsed.error.errors[0].message };
    }
    
    const { questionId, answerId, commentContent } = parsed.data;

    try {
        const answerRef = db.collection("questions").doc(questionId).collection("answers").doc(answerId);
        const newCommentRef = answerRef.collection("comments").doc();

        await db.runTransaction(async (transaction) => {
            const answerDoc = await transaction.get(answerRef);
            if (!answerDoc.exists) {
                throw new Error("A resposta não existe!");
            }

            transaction.set(newCommentRef, {
                content: commentContent,
                author: "Leitor Anônimo",
                authorAvatar: `https://i.pravatar.cc/150?u=${Math.random()}`,
                createdAt: new Date(),
                upvotes: 0,
                downvotes: 0,
            });

            transaction.update(answerRef, { commentsCount: FieldValue.increment(1) });
        });

        revalidatePath(`/[lang]/forum/${questionId}`);
        return { success: true };

    } catch (error) {
        await logError(error as Error, {
            flow: 'createCommentOnAnswer',
            ...parsed.data,
        });
        return { error: "Falha ao publicar comentário." };
    }
}


const VoteOnAnswerCommentSchema = z.object({
  questionId: z.string().min(1),
  answerId: z.string().min(1),
  commentId: z.string().min(1),
});


async function handleCommentVote(formData: FormData, voteType: 'upvotes' | 'downvotes') {
    const parsed = VoteOnAnswerCommentSchema.safeParse({
        questionId: formData.get("questionId"),
        answerId: formData.get("answerId"),
        commentId: formData.get("commentId"),
    });

    if (!parsed.success) {
        return { error: "IDs inválidos." };
    }

    const { questionId, answerId, commentId } = parsed.data;

    try {
        const commentRef = db.collection("questions").doc(questionId).collection("answers").doc(answerId).collection("comments").doc(commentId);
        await commentRef.update({
            [voteType]: FieldValue.increment(1)
        });
        revalidatePath(`/[lang]/forum/${questionId}`);
        return { success: true };
    } catch (error) {
        await logError(error as Error, {
            flow: 'handleCommentVote',
            voteType,
            ...parsed.data
        });
        return { error: `Falha ao registrar voto.` };
    }
}


export async function upvoteAnswerComment(formData: FormData) {
  return handleCommentVote(formData, 'upvotes');
}

export async function downvoteAnswerComment(formData: FormData) {
  return handleCommentVote(formData, 'downvotes');
}
