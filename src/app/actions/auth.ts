
"use server";

import { auth } from '@/lib/firebase-admin';
import { logError } from './logging';
import { z } from 'zod';

const EmailSchema = z.object({
    email: z.string().email("Por favor, insira um email válido."),
});

/**
 * Sends a password reset email to a user.
 * @param prevState The previous form state.
 * @param formData The form data containing the user's email.
 */
export async function sendPasswordReset(prevState: any, formData: FormData) {
    const parsed = EmailSchema.safeParse({
        email: formData.get("email"),
    });

    if (!parsed.success) {
        return { error: parsed.error.errors[0].message };
    }

    try {
        await auth.generatePasswordResetLink(parsed.data.email);
        return { success: true, message: "Se o email estiver cadastrado, um link para redefinir a senha foi enviado." };
    } catch (error: any) {
        // We intentionally don't reveal if an email exists or not for security reasons.
        // So, we return a success message even if the user is not found.
        if (error.code === 'auth/user-not-found') {
            return { success: true, message: "Se o email estiver cadastrado, um link para redefinir a senha foi enviado." };
        }
        await logError(error as Error, {
            flow: 'sendPasswordReset',
            email: parsed.data.email,
        });
        return { error: "Ocorreu um erro ao tentar enviar o email." };
    }
}
