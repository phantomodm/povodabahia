
'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import dynamic from "next/dynamic";
import { Skeleton } from "@/components/ui/skeleton";
import { LocationProvider, useLocation } from "@/hooks/use-location";
import { Button } from "@/components/ui/button";
import { generateDiscoveryVideo } from "@/ai/flows/generate-discovery-video";
import { useState, useTransition } from "react";
import { useToast } from "@/components/ui/use-toast";
import { LoaderCircle, Sparkles } from "lucide-react";

const ModerationTool = dynamic(() => import('@/components/ModerationTool').then(mod => mod.ModerationTool), {
  loading: () => <Skeleton className="h-48 w-full" />,
});

const LocationSettings = dynamic(() => import('@/components/LocationSettings').then(mod => mod.LocationSettings), {
    loading: () => <Skeleton className="h-16 w-full" />,
});


function ContentGenerationSection() {
    const { city, loading: locationLoading } = useLocation();
    const { toast } = useToast();
    const [isPending, startTransition] = useTransition();

    const handleGenerate = () => {
        startTransition(async () => {
            toast({ title: "Iniciando geração de vídeo...", description: `Buscando um local em ${city}. Isso pode levar um minuto.` });
            try {
                const result = await generateDiscoveryVideo({ city });
                toast({ title: "Vídeo Gerado com Sucesso!", description: `Vídeo para ${result.locationName} foi criado e salvo.` });
            } catch (error: any) {
                console.error(error);
                toast({ variant: 'destructive', title: "Erro ao Gerar Vídeo", description: error.message });
            }
        });
    }
    
    return (
        <Card>
            <CardHeader>
                <CardTitle className="font-headline text-2xl">Geração de Conteúdo por Descoberta</CardTitle>
                <CardDescription>
                   Use a IA para descobrir um ponto turístico na cidade atual ({city}) e gerar um vídeo para ele.
                </CardDescription>
            </CardHeader>
            <CardContent>
                <Button onClick={handleGenerate} disabled={locationLoading || isPending}>
                    {isPending ? <LoaderCircle className="mr-2 h-4 w-4 animate-spin" /> : <Sparkles className="mr-2 h-4 w-4" />}
                    Gerar Vídeo de {city}
                </Button>
            </CardContent>
        </Card>
    )
}

function AdminModeratePageContent() {
    return (
        <div className="space-y-8">
            <Card>
                <CardHeader>
                <CardTitle className="font-headline text-2xl">Moderação de Conteúdo</CardTitle>
                <CardDescription>
                    Use esta ferramenta para analisar textos e garantir que estejam de acordo com as diretrizes da comunidade.
                </CardDescription>
                </CardHeader>
                <CardContent>
                    <ModerationTool />
                </CardContent>
            </Card>

            <ContentGenerationSection />
            
            <Card>
                <CardHeader>
                <CardTitle className="font-headline text-2xl">Configuração de Localização de Contexto</CardTitle>
                <CardDescription>
                    Defina uma localização para contextualizar o conteúdo gerado em outras partes do app. A cidade detectada atualmente é <strong>{useLocation().city}</strong>.
                </CardDescription>
                </CardHeader>
                <CardContent className="pt-4">
                    <LocationSettings />
                </CardContent>
            </Card>
        </div>
    )
}


export default function AdminModeratePage() {
  // The main provider is in the root layout, but we can wrap it again
  // for components on this page that might not be under the root layout in all scenarios (like testing).
  return (
    <LocationProvider>
        <AdminModeratePageContent />
    </LocationProvider>
  );
}
