
'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { LocationProvider } from "@/hooks/use-location";
import { ModerationTool } from "@/components/ModerationTool";
import { LocationSettings } from "@/components/LocationSettings";
import { ContentGeneration } from "@/components/ContentGeneration";
import { TrendArticleGenerator } from "@/components/TrendArticleGenerator";
import { QuizGenerator } from "@/components/QuizGenerator";

export default function AdminModeratePage() {
    return (
         <LocationProvider>
            <div className="p-4 md:p-6 space-y-6">
                <Card>
                    <CardHeader>
                        <CardTitle>Ferramenta de Moderação de Conteúdo</CardTitle>
                        <CardDescription>
                            Use a IA para analisar textos gerados por usuários (como reportagens e perguntas no fórum) em busca de violações das diretrizes da comunidade.
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <ModerationTool />
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle>Geração Automática de Conteúdo</CardTitle>
                        <CardDescription>
                           Use a IA para gerar conteúdo novo e envolvente para o aplicativo, como artigos completos e vídeos de descoberta para locais turísticos.
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="pt-4">
                        <ContentGeneration />
                    </CardContent>
                </Card>
                
                <Card>
                    <CardHeader>
                        <CardTitle>Geração de Artigo por Tendência</CardTitle>
                        <CardDescription>
                           Analise os dados de viagem dos usuários para identificar um local em alta e gerar automaticamente um artigo de notícias sobre ele.
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="pt-4">
                        <TrendArticleGenerator />
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle>Gerador de Quiz de Paquera</CardTitle>
                        <CardDescription>
                           Use a IA para criar novos quizzes de cenário para o módulo de paquera, ajudando a melhorar a compatibilidade dos matches.
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="pt-4">
                        <QuizGenerator />
                    </CardContent>
                </Card>

                 <Card>
                    <CardHeader>
                        <CardTitle>Configuração de Localização Global</CardTitle>
                        <CardDescription>
                            Defina manualmente uma localização para todo o aplicativo. Isso é útil para testar como o conteúdo gerado pela IA se adapta a diferentes cidades.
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
