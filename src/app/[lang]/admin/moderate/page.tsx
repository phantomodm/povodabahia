import { ModerationTool } from "@/components/ModerationTool";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { LocationSettings } from "@/components/LocationSettings";

export default function AdminModeratePage() {
  return (
    <div className="space-y-8 max-w-4xl mx-auto">
      <div>
        <h1 className="text-3xl font-headline text-primary">Ferramentas de Administrador</h1>
        <p className="text-muted-foreground">Gerencie o conteúdo e as configurações do aplicativo.</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="font-headline text-2xl">Moderação de Conteúdo com IA</CardTitle>
          <CardDescription>
            Use esta ferramenta para analisar textos de fóruns e notícias geradas por usuários para garantir que sigam as diretrizes da comunidade.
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
            Ajuste o raio de serviço para negócios e eventos locais.
          </CardDescription>
        </CardHeader>
        <CardContent className="pt-4">
            <LocationSettings />
        </CardContent>
      </Card>
    </div>
  );
}
