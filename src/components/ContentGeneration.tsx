
"use client";

import { useTransition } from 'react';
import { Button } from "./ui/button";
import { useLocation } from "@/hooks/use-location";
import { generateDiscoveryVideo } from '@/ai/flows/generate-discovery-video';
import { useToast } from '@/hooks/use-toast';
import { Sparkles, LoaderCircle } from 'lucide-react';

export function ContentGeneration() {
    const { city } = useLocation();
    const [isPending, startTransition] = useTransition();
    const { toast } = useToast();

    const handleGenerate = () => {
        startTransition(async () => {
            toast({
                title: "Geração de Vídeo Iniciada",
                description: `A IA está criando um novo vídeo de descoberta para ${city}. Isso pode levar alguns minutos.`,
            });
            try {
                const result = await generateDiscoveryVideo({ city });
                 toast({
                    title: "Vídeo Gerado com Sucesso!",
                    description: `Um novo vídeo para "${result.locationName}" foi criado e salvo.`,
                });
            } catch (error) {
                console.error("Error generating discovery video:", error);
                toast({
                    variant: "destructive",
                    title: "Falha na Geração do Vídeo",
                    description: "Ocorreu um erro ao tentar gerar o vídeo de descoberta.",
                });
            }
        })
    }

    return (
        <div className="space-y-2">
            <Button onClick={handleGenerate} disabled={isPending}>
                {isPending ? <LoaderCircle className="mr-2 h-4 w-4 animate-spin" /> : <Sparkles className="mr-2 h-4 w-4" />}
                Gerar Novo Vídeo de Descoberta
            </Button>
            <p className="text-xs text-muted-foreground">
                Isso instruirá a IA a encontrar um ponto turístico em **{city}** e gerar um novo vídeo para ele.
            </p>
        </div>
    )
}
