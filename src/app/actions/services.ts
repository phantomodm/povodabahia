
"use server";

import { db } from '@/lib/firebase-admin';
import { logError } from './logging';
import { getAuthenticatedUser } from '@/lib/get-authenticated-user';
import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { estimateServiceCost } from '@/ai/flows/estimate-service-cost';
import { remoteConfig } from '@/lib/firebase-admin';

/**
 * Fetches service providers, using hardcoded data if dev mode is enabled.
 * @returns An object containing a list of service providers.
 */
export async function getServiceProviders() {
    const config = await remoteConfig.getTemplate();
    const isDevMode = config.parameters.dev_mode_enabled.defaultValue?.value === 'true';

    if (isDevMode) {
        console.log("DEV MODE: Returning hardcoded service providers.");
        return { 
            providers: [
                { id: "encanador-rapido", name: "Encanador Rápido", mainService: "Encanador", rating: 4.9, reviews: 123, avatar: "https://i.pravatar.cc/150?u=encanador-rapido" },
                { id: "eletricista-confianca", name: "Eletricista de Confiança", mainService: "Eletricista", rating: 4.8, reviews: 88, avatar: "https://i.pravatar.cc/150?u=eletricista-confianca" },
            ]
        };
    }

    try {
        const servicesSnapshot = await db.collection('services').get();
        if (servicesSnapshot.empty) {
            return { providers: [] };
        }

        const providers = servicesSnapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
        }));
        
        return { providers };

    } catch (error) {
        await logError(error as Error, { flow: 'getServiceProviders' });
        return { providers: [] };
    }
}


const QuoteRequestSchema = z.object({
    providerId: z.string().min(1),
    problemDescription: z.string().min(20, "Por favor, descreva o problema com mais detalhes."),
    // In a future version, we would validate photo URLs here
});

/**
 * Handles the submission of a quote request from a user to a service provider.
 * @param prevState The previous state of the form.
 * @param formData The form data from the quote request.
 */
export async function requestQuote(prevState: any, formData: FormData) {
    const user = await getAuthenticatedUser();
    if (!user) {
        return { error: "Você precisa estar logado para solicitar um orçamento." };
    }

    const parsed = QuoteRequestSchema.safeParse({
        providerId: formData.get('providerId'),
        problemDescription: formData.get('problemDescription'),
    });

    if (!parsed.success) {
        return { error: parsed.error.errors[0].message };
    }

    try {
        const { providerId, problemDescription } = parsed.data;

        const providerDoc = await db.collection('services').doc(providerId).get();
        if (!providerDoc.exists) {
            return { error: "Provedor de serviço não encontrado." };
        }
        const providerData = providerDoc.data()!;

        // Call the AI flow to get an estimate
        const aiEstimate = await estimateServiceCost({
            serviceType: providerData.mainService,
            description: problemDescription
        });

        await db.collection('quote_requests').add({
            userId: user.uid,
            providerId: providerId,
            description: problemDescription,
            status: 'pending_analysis',
            createdAt: new Date(),
            aiEstimate: aiEstimate, // Save the AI estimate to the request
        });

        revalidatePath(`/services/quote/${providerId}`);
        return { success: true, error: null };

    } catch (error) {
        const errorMessage = "Falha ao enviar a solicitação de orçamento.";
        await logError(error as Error, {
            flow: 'requestQuote',
            userId: user.uid,
        });
        return { success: false, error: errorMessage };
    }
}

/**
 * Fetches data for a single service provider.
 * Uses hardcoded data if dev mode is enabled.
 * @param providerId The ID of the provider to fetch.
 * @returns The provider's data or null if not found.
 */
export async function getProviderData(providerId: string) {
    const config = await remoteConfig.getTemplate();
    const isDevMode = config.parameters.dev_mode_enabled.defaultValue?.value === 'true';

    if (isDevMode && providerId === "encanador-rapido") {
        console.log("DEV MODE: Returning hardcoded provider data.");
        return {
            id: "encanador-rapido",
            name: "Encanador Rápido",
            category: "Encanador",
            rating: 4.9,
            reviews: 123,
            verified: true,
            image: "https://placehold.co/1200x400",
            hint: "plumbing tools",
            gallery: [
                { id: "1", url: "https://placehold.co/600x400", hint: "plumber fixing leak" },
                { id: "2", url: "https://placehold.co/600x400", hint: "plumber with tools" },
                { id: "3", url: "https://placehold.co/600x400", hint: "new bathroom faucet" },
            ],
            services: [
                { id: "vazamentos", name: "Conserto de Vazamentos", price: "Sob consulta" },
                { id: "desentupimento", name: "Desentupimento", price: "A partir de R$ 150" },
                { id: "instalacao", name: "Instalação de Torneiras e Chuveiros", price: "Sob consulta" }
            ],
            description: "Especialista em soluções hidráulicas rápidas e eficientes para residências e comércios. Atendimento 24 horas para emergências.",
            reviewsList: [
                { author: "Maria S.", rating: 5, comment: "Serviço excelente! Resolveu meu vazamento em menos de uma hora." },
                { author: "João P.", rating: 4, comment: "Bom profissional, mas demorou um pouco para chegar." },
            ],
            userId: 'dummy-provider-id-1' // Placeholder user ID for chat
        };
    }

    try {
        const providerDoc = await db.collection('services').doc(providerId).get();
        if (!providerDoc.exists) return null;

        const providerData = providerDoc.data()!;
        
        // In a real app, reviews would be a subcollection. For now, we use a placeholder.
        const reviewsList = [
            { author: "Maria S.", rating: 5, comment: "Serviço excelente! Resolveu meu vazamento em menos de uma hora." },
            { author: "João P.", rating: 4, comment: "Bom profissional, mas demorou um pouco para chegar." },
        ];

        return {
            id: providerDoc.id,
            name: providerData.name || "Profissional Anônimo",
            category: providerData.mainService || "Serviços Gerais",
            rating: providerData.averageRating || 0,
            reviews: providerData.reviewCount || 0,
            verified: true, 
            image: providerData.photos?.[0] || "https://placehold.co/1200x400",
            hint: "professional tools",
            gallery: providerData.photos?.slice(1).map((p: string, i: number) => ({ id: `${i}`, url: p, hint: "service photo" })) || [],
            services: providerData.services?.map((s: string) => ({ id: s, name: s, price: "Sob consulta" })) || [],
            description: providerData.bio || "Este profissional ainda não adicionou uma descrição.",
            reviewsList: reviewsList,
            userId: providerData.userId 
        };
    } catch (error) {
        await logError(error as Error, { flow: 'getProviderData', providerId });
        return null;
    }
}
