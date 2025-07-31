
"use client";

import { useTransition } from 'react';
import { Button } from "./ui/button";
import { useToast } from '@/hooks/use-toast';
import { Newspaper, LoaderCircle } from 'lucide-react';
import { generateTravelArticleFromTrendsFlow } from '@/ai/flows/generate-travel-trends-article';

export function TrendArticleGenerator() {
    const [isPending, startTransition] = useTransition();
    const { toast } = useToast();

    const handleGenerate = () => {
        startTransition(async () => {
            toast({
                title: "Geração de Artigo Iniciada",
                description: `A IA está analisando as tendências de viagem e criando um novo artigo. Isso pode levar um momento.`,
            });
            try {
                const result = await generateTravelArticleFromTrendsFlow();
                 toast({
                    title: "Artigo Gerado com Sucesso!",
                    description: `Um novo artigo sobre a tendência "${result.trend}" foi criado e publicado.`,
                });
            } catch (error) {
                console.error("Error generating trend article:", error);
                toast({
                    variant: "destructive",
                    title: "Falha na Geração do Artigo",
                    description: "Ocorreu um erro ao tentar gerar o artigo de tendências.",
                });
            }
        })
    }

    return (
        <div className="space-y-2">
            <Button onClick={handleGenerate} disabled={isPending}>
                {isPending ? <LoaderCircle className="mr-2 h-4 w-4 animate-spin" /> : <Newspaper className="mr-2 h-4 w-4" />}
                Gerar Artigo de Tendências de Viagem
            </Button>
            <p className="text-xs text-muted-foreground">
                Isso irá simular a análise de dados de usuários, encontrar um local popular e publicar um artigo sobre ele na página de Jornalismo.
            </p>
        </div>
    )
}
