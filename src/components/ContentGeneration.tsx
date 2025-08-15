
"use client";

import { useTransition } from 'react';
import { Button } from "./ui/button";
import { useLocation } from "@/hooks/use-location";
import { generateDiscoveryVideo } from '@/ai/flows/generate-discovery-video';
import { useToast } from '@/hooks/use-toast';
import { Sparkles, LoaderCircle, Newspaper } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Label } from './ui/label';
import { Input } from './ui/input';
import { generateArticle } from '@/ai/flows/generate-article';

function DiscoveryVideoGenerator() {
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
        <Card>
            <CardHeader>
                <CardTitle>Gerador de Vídeo de Descoberta</CardTitle>
                <CardDescription>
                    Gere um vídeo curto de um local turístico aleatório em <strong>{city}</strong> para usar em posts sociais ou como conteúdo de preenchimento.
                </CardDescription>
            </CardHeader>
            <CardContent>
                 <Button onClick={handleGenerate} disabled={isPending}>
                    {isPending ? <LoaderCircle className="mr-2 h-4 w-4 animate-spin" /> : <Sparkles className="mr-2 h-4 w-4" />}
                    Gerar Novo Vídeo de Descoberta
                </Button>
            </CardContent>
        </Card>
    )
}


function ArticleGenerator() {
    const [isPending, startTransition] = useTransition();
    const { toast } = useToast();

    const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        const formData = new FormData(event.currentTarget);
        const topic = formData.get('topic') as string;

        if (!topic) {
            toast({ title: 'Tópico não pode estar vazio.', variant: 'destructive' });
            return;
        }

        startTransition(async () => {
            toast({
                title: "Geração de Artigo Iniciada",
                description: `A IA está escrevendo um artigo sobre "${topic}". Isso pode levar um momento.`,
            });
            try {
                const result = await generateArticle({ topic });
                 toast({
                    title: "Artigo Gerado com Sucesso!",
                    description: `Um novo artigo com o ID ${result.articleId} foi criado e publicado.`,
                });
            } catch (error) {
                console.error("Error generating article:", error);
                toast({
                    variant: "destructive",
                    title: "Falha na Geração do Artigo",
                    description: "Ocorreu um erro ao tentar gerar o artigo.",
                });
            }
        });
    }

    return (
        <Card>
            <CardHeader>
                <CardTitle>Gerador de Artigo Completo</CardTitle>
                <CardDescription>
                   Forneça um tópico e a IA escreverá um artigo completo, incluindo título, conteúdo e uma imagem, e o publicará na página de Jornalismo.
                </CardDescription>
            </CardHeader>
            <CardContent>
                <form onSubmit={handleSubmit} className="space-y-4">
                     <div className="space-y-2">
                        <Label htmlFor="topic">Tópico do Artigo</Label>
                        <Input id="topic" name="topic" placeholder="Ex: A história do Farol da Barra" required />
                    </div>
                     <Button type="submit" disabled={isPending}>
                        {isPending ? <LoaderCircle className="mr-2 h-4 w-4 animate-spin" /> : <Newspaper className="mr-2 h-4 w-4" />}
                        Gerar Artigo
                    </Button>
                </form>
            </CardContent>
        </Card>
    )
}


export function ContentGeneration() {
    return (
        <div className="space-y-6">
            <DiscoveryVideoGenerator />
            <ArticleGenerator />
        </div>
    )
}
