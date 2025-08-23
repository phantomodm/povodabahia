

'use server';

import { db } from '@/lib/firebase-admin';
import { logError } from './logging';
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { FieldValue, DocumentSnapshot } from "firebase-admin/firestore";
import { getAuthenticatedUser } from "@/lib/get-authenticated-user";
import { moderateContent } from '@/ai/flows/moderate-content';
import { generateCustomVideo } from '@/ai/flows/generate-custom-video';
import { sanitizeAndLinkify } from '@/lib/sanitize';
import { getUserProfile } from './users';


const PostSchema = z.object({
  content: z.string().min(1, "O post não pode estar vazio.").max(280, "O post não pode ter mais de 280 caracteres."),
  geohash: z.string().optional(),
  videoPrompt: z.string().optional(),
  // The 'image' field will be a File object on the client, but we don't validate it here with Zod.
  // We'll handle it separately in the action.
});

export async function createPost(formData: FormData) {
  const user = await getAuthenticatedUser();
  if (!user) {
    return { error: "Você precisa estar logado para postar." };
  }

  const parsed = PostSchema.safeParse({
    content: formData.get("content"),
    geohash: formData.get("geohash"),
    videoPrompt: formData.get("videoPrompt"),
  });

  if (!parsed.success) {
    return { error: parsed.error.errors[0].message };
  }

  try {
    const { content, geohash, videoPrompt } = parsed.data;
    const authorProfile = await getUserProfile(user.uid);

    // Automatic Content Moderation
    const moderationResult = await moderateContent({ text: content });
    if (!moderationResult.isSafe) {
        return { error: `Conteúdo impróprio: ${moderationResult.reason}` };
    }

    let videoUrl = null;
    let imageUrl = null;
    const imageFile = formData.get('image') as File;

    if (videoPrompt) {
        const videoResult = await generateCustomVideo({ prompt: videoPrompt });
        videoUrl = videoResult.videoUrl;
    } else if (imageFile) {
        // In a real app, this is where you would upload the `imageFile` to a cloud storage service
        // like Firebase Storage and get a public URL.
        // For now, we will simulate this by using a placeholder.
        console.log(`Simulating upload for image: ${imageFile.name}`);
        imageUrl = "https://placehold.co/800x600"; // Placeholder URL
    }


    await db.collection("posts").add({
      authorId: user.uid,
      authorName: authorProfile?.name || user.name || "Usuário Anônimo",
      authorAvatar: authorProfile?.photos?.[0] || user.picture || `https://i.pravatar.cc/150?u=${user.uid}`,
      authorHandle: user.email || `@usuario_${user.uid.substring(0,5)}`,
      content: sanitizeAndLinkify(content),
      geohash: geohash,
      videoUrl: videoUrl,
      imageUrl: imageUrl, // Add the image URL to the document
      likes: 0,
      commentsCount: 0, 
      createdAt: FieldValue.serverTimestamp(),
    });

    revalidatePath("/[lang]/social");
    return { success: true };
  } catch (error) {
    await logError(error as Error, { flow: 'createPost', userId: user.uid });
    const errorMessage = error instanceof Error ? error.message : "Falha ao criar o post.";
    return { error: errorMessage };
  }
}

const CommentSchema = z.object({
  postId: z.string().min(1),
  commentContent: z.string().min(1, "O comentário não pode estar vazio."),
});

export async function createComment(formData: FormData) {
  const user = await getAuthenticatedUser();
  if (!user) {
    return { error: "Você precisa estar logado para comentar." };
  }

  const parsed = CommentSchema.safeParse({
    postId: formData.get("postId"),
    commentContent: formData.get("commentContent"),
  });

  if (!parsed.success) {
    return { error: parsed.error.errors[0].message };
  }
  
  try {
    const postRef = db.collection("posts").doc(parsed.data.postId);
    const commentRef = postRef.collection("comments").doc();
    const authorProfile = await getUserProfile(user.uid);


    await db.runTransaction(async (transaction) => {
        const postDoc = await transaction.get(postRef);
        if (!postDoc.exists) {
            throw new Error("Post não encontrado.");
        }
        transaction.set(commentRef, {
            authorId: user.uid,
            authorName: authorProfile?.name || user.name || "Usuário Anônimo",
            authorAvatar: authorProfile?.photos?.[0] || user.picture || `https://i.pravatar.cc/150?u=${user.uid}`,
            content: sanitizeAndLinkify(parsed.data.commentContent),
            createdAt: FieldValue.serverTimestamp(),
        });
        transaction.update(postRef, { commentsCount: FieldValue.increment(1) });
    });
    
    revalidatePath("/[lang]/social");
    return { success: true };

  } catch (error) {
    await logError(error as Error, { flow: 'createComment', userId: user.uid, postId: parsed.data.postId });
    const errorMessage = error instanceof Error ? error.message : "Falha ao criar o comentário.";
    return { error: errorMessage };
  }
}

export async function getPosts(geohash?: string, limitParam: number = 10, startAfterDoc?: DocumentSnapshot) {
    try {
        let query: FirebaseFirestore.Query<FirebaseFirestore.DocumentData> = db.collection("posts");

        if (geohash) {
             query = query.where("geohash", "==", geohash);
        }

        query = query.orderBy("createdAt", "desc").limit(limitParam);

        if (startAfterDoc) {
            query = query.startAfter(startAfterDoc);
        }

        const snapshot = await query.get();
        if (snapshot.empty && !startAfterDoc) {
             return {
                posts: [
                    {
                        id: 'post1',
                        content: 'Dia incrível hoje no Porto da Barra! O mar estava perfeito. ☀️ #Salvador #Bahia',
                        authorId: 'user-bruno',
                        authorName: 'Bruno Carvalho',
                        authorAvatar: `https://i.pravatar.cc/150?u=user-bruno`,
                        authorHandle: '@brunosurfista',
                        likes: 42,
                        commentsCount: 2,
                        geohash: 'd1mz',
                        createdAt: new Date().toISOString(),
                        comments: [
                            { id: 'c1', authorName: 'Alice Santos', authorAvatar: 'https://i.pravatar.cc/150?u=user-alice', content: 'Que foto linda! Deu até vontade de ir.', createdAt: new Date().toISOString() },
                            { id: 'c2', authorName: 'Carla Paixão', authorAvatar: 'https://i.pravatar.cc/150?u=user-carla', content: 'Amo esse lugar!', createdAt: new Date().toISOString() },
                        ]
                    }
                ],
                lastDoc: null
            };
        }

        const posts = await Promise.all(snapshot.docs.map(async (doc) => {
            const data = doc.data();
            
            const commentsSnapshot = await doc.ref.collection("comments").orderBy("createdAt", "asc").limit(5).get();
            const comments = commentsSnapshot.docs.map(commentDoc => {
                const commentData = commentDoc.data();
                return {
                    id: commentDoc.id,
                    ...commentData,
                    createdAt: commentData.createdAt?.toDate ? commentData.createdAt.toDate().toISOString() : new Date().toISOString(),
                }
            });

            return { 
                id: doc.id, 
                ...data,
                createdAt: data.createdAt?.toDate ? data.createdAt.toDate().toISOString() : new Date().toISOString(),
                comments: comments || [],
            }
        }));
        
        const lastVisible = snapshot.docs[snapshot.docs.length-1];

        return { posts, lastDoc: lastVisible };

    } catch (error) {
        await logError(error as Error, { flow: 'getPosts', geohash });
        return { posts: [], lastDoc: null, error: "Failed to fetch posts." };
    }
}

export async function deletePost(id: string) {
    const user = await getAuthenticatedUser();
    if (!user) {
        return { error: "Usuário não autenticado." };
    }

    try {
        const postRef = db.collection("posts").doc(id);
        const postDoc = await postRef.get();
        if (!postDoc.exists || postDoc.data()?.authorId !== user.uid) {
            return { error: "Você não tem permissão para deletar este post."}
        }

        const commentsSnapshot = await postRef.collection('comments').get();
        
        const batch = db.batch();
        commentsSnapshot.docs.forEach(doc => {
            batch.delete(doc.ref);
        });
        batch.delete(postRef);

        await batch.commit();

        revalidatePath("/[lang]/social");
        return { success: true };
    } catch (error) {
        await logError(error as Error, { flow: 'deletePost', postId: id });
        return { error: "Falha ao deletar o post." };
    }
}

export async function likePost(id: string) {
    try {
        const postRef = db.collection("posts").doc(id);
        // In a real app, you would also track who liked the post to prevent multiple likes from the same user.
        await postRef.update({
            likes: FieldValue.increment(1)
        });
        revalidatePath("/[lang]/social");
        return { success: true };
    } catch (error) {
        await logError(error as Error, { flow: 'likePost', postId: id });
        return { error: "Falha ao curtir o post." };
    }
}
