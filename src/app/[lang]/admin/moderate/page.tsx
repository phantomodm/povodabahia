
'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { LocationProvider } from "@/hooks/use-location";
import { ModerationTool } from "@/components/ModerationTool";
import { LocationSettings } from "@/components/LocationSettings";

export default function AdminModeratePage() {
    return (
         <LocationProvider>
            <div className="p-4 md:p-6 space-y-6">
                <Card>
                    <CardHeader>
                        <CardTitle>Ferramenta de Moderação de Conteúdo</CardTitle>
                        <CardDescription>
                            Use a IA para analisar textos gerados por usuários em busca de violações das diretrizes da comunidade.
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <ModerationTool />
                    </CardContent>
                </Card>
                 <Card>
                    <CardHeader>
                        <CardTitle>Configuração de Localização Global</CardTitle>
                        <CardDescription>
                            Defina uma localização para todo o aplicativo para dar contexto à IA ao gerar conteúdo ou para fins de teste.
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="pt-4">
                        <LocationSettings />
                    </CardContent>
                </Card>
            </div>
         </LocationProvider>
    )
}
