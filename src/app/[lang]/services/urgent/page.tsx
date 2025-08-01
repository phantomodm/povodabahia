
import { MainLayout } from "@/components/MainLayout";
import { AppHeader } from "@/components/AppHeader";
import { Locale } from "@/i18n-config";
import { getDictionary } from "@/lib/get-dictionary";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Siren, Send } from "lucide-react";

// In a real app, this would come from a shared config or database
const URGENT_SERVICE_CATEGORIES = [
    { name: "Encanador", value: "Encanador" },
    { name: "Eletricista", value: "Eletricista" },
    { name: "Chaveiro", value: "Chaveiro" },
];

export default async function UrgentRequestPage({ params }: { params: { lang: Locale } }) {
  const dictionary = await getDictionary(params.lang);
  // const t = dictionary.services.urgent;

  return (
    <MainLayout lang={params.lang} dictionary={dictionary}>
      <AppHeader lang={params.lang} dictionary={dictionary} showBackButton />
      <div className="p-4 max-w-2xl mx-auto space-y-6">
        <CardHeader className="p-0 text-center">
            <Siren className="w-16 h-16 mx-auto text-destructive" />
            <CardTitle className="text-3xl font-headline mt-4 text-destructive">Pedido Urgente</CardTitle>
            <CardDescription>
                Seu pedido será enviado para os profissionais disponíveis mais próximos. O primeiro a aceitar entrará em contato.
            </CardDescription>
        </CardHeader>
        
        <form action={() => {}} className="space-y-6">
            <Card>
                <CardHeader>
                    <CardTitle>Detalhes do Serviço Urgente</CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                    <div className="space-y-2">
                        <Label htmlFor="serviceType" className="text-lg font-semibold">Qual profissional você precisa?</Label>
                         <Select name="serviceType" required>
                            <SelectTrigger>
                                <SelectValue placeholder="Selecione o tipo de serviço" />
                            </SelectTrigger>
                            <SelectContent>
                                {URGENT_SERVICE_CATEGORIES.map((category) => (
                                    <SelectItem key={category.value} value={category.value}>{category.name}</SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="problemDescription" className="text-lg font-semibold">Descreva sua emergência</Label>
                        <Textarea 
                            id="problemDescription"
                            name="problemDescription"
                            placeholder="Ex: 'Cano estourado debaixo da pia da cozinha, está vazando muita água.'"
                            rows={5}
                            required
                        />
                    </div>
                </CardContent>
            </Card>
            <Button type="submit" className="w-full h-12 text-lg" variant="destructive">
              <Send className="mr-2 h-5 w-5" />
              Enviar Pedido Urgente
            </Button>
        </form>
      </div>
    </MainLayout>
  );
}
