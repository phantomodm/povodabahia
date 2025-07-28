
import { ModerationTool } from "@/components/ModerationTool";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";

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
            <div className="space-y-4">
                <Label htmlFor="radius-slider">Raio de Serviço (km)</Label>
                <div className="flex items-center gap-4">
                    <Slider
                        id="radius-slider"
                        defaultValue={[10]}
                        max={50}
                        step={1}
                    />
                    <span className="font-mono text-lg w-12 text-center">10km</span>
                </div>
            </div>
        </CardContent>
      </Card>
    </div>
  );
}
