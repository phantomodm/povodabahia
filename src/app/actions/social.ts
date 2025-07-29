
"use server";

import { db } from "@/lib/firebase-admin";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { FieldValue } from "firebase-admin/firestore";
import { getAuthenticatedUser } from "@/lib/get-authenticated-user";

const PostSchema = z.object({
  content: z.string().min(1, "O post não pode estar vazio.").max(280, "O post não pode ter mais de 280 caracteres."),
});

export async function createPost(formData: FormData) {
  const user = await getAuthenticatedUser();
  if (!user) {
    return { error: "Você precisa estar logado para postar." };
  }

  const parsed = PostSchema.safeParse({
    content: formData.get("content"),
  });

  if (!parsed.success) {
    return { error: parsed.error.errors[0].message };
  }

  try {
    await db.collection("posts").add({
      authorId: user.uid,
      authorName: user.name || "Usuário Anônimo",
      authorAvatar: user.picture || `https://i.pravatar.cc/150?u=${user.uid}`,
      authorHandle: user.email || `@usuario_${user.uid.substring(0,5)}`,
      content: parsed.data.content,
      likes: 0,
      comments: 0,
      createdAt: FieldValue.serverTimestamp(),
    });

    revalidatePath("/[lang]/social");
    revalidatePath("/[lang]/timeline");
    return { success: true };
  } catch (error) {
    console.error("Error creating post:", error);
    return { error: "Falha ao criar o post." };
  }
}

export async function getPosts() {
    try {
        const snapshot = await db.collection("posts").orderBy("createdAt", "desc").get();
        if (snapshot.empty) {
            return [];
        }
        return snapshot.docs.map(doc => {
            const data = doc.data();
            return { 
                id: doc.id, 
                ...data,
                // Convert Firestore Timestamp to a serializable format (ISO string)
                createdAt: data.createdAt?.toDate ? data.createdAt.toDate().toISOString() : new Date().toISOString(),
            }
        });
    } catch (error) {
        console.error("Error getting posts:", error);
        return [];
    }
}

export async function deletePost(id: string) {
    try {
        // In a real app, you'd add security rules to ensure only the post author or an admin can delete.
        await db.collection("posts").doc(id).delete();
        revalidatePath("/[lang]/social");
        revalidatePath("/[lang]/timeline");
        return { success: true };
    } catch (error) {
        console.error("Error deleting post:", error);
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
        revalidatePath("/[lang]/timeline");
        return { success: true };
    } catch (error) {
        console.error("Error liking post:", error);
        return { error: "Falha ao curtir o post." };
    }
}
