
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import dynamic from "next/dynamic";
import { Skeleton } from "@/components/ui/skeleton";
import { LocationProvider } from "@/hooks/use-location";

const ModerationTool = dynamic(() => import('@/components/ModerationTool').then(mod => mod.ModerationTool), {
  loading: () => <Skeleton className="h-48 w-full" />,
});

const LocationSettings = dynamic(() => import('@/components/LocationSettings').then(mod => mod.LocationSettings), {
    loading: () => <Skeleton className="h-16 w-full" />,
});

export default function AdminModeratePage() {
  return (
    <LocationProvider>
        <div className="space-y-8">
            <Card>
                <CardHeader>
                <CardTitle className="font-headline text-2xl">Moderação e Geração de Conteúdo com IA</CardTitle>
                <CardDescription>
                    Use esta ferramenta para analisar textos e gerar notícias. O conteúdo será contextualizado com base na localização definida abaixo.
                </CardDescription>
                </CardHeader>
                <CardContent>
                    <ModerationTool />
                </CardContent>
            </Card>
            
            <Card>
                <CardHeader>
                <CardTitle className="font-headline text-2xl">Configuração de Localização</CardTitle>
                <CardDescription>
                    Defina uma localização para contextualizar o conteúdo gerado.
                </CardDescription>
                </CardHeader>
                <CardContent className="pt-4">
                    <LocationSettings />
                </CardContent>
            </Card>
        </div>
    </LocationProvider>
  );
}
