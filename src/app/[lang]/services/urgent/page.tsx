
'use client';

import { MainLayout } from "@/components/MainLayout";
import { AppHeader } from "@/components/AppHeader";
import { Locale } from "@/i18n-config";
import { getDictionary } from "@/lib/get-dictionary";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Siren, Send, LoaderCircle, CheckCircle2 } from "lucide-react";
import { useEffect, useState } from "react";
import { useFormState, useFormStatus } from "react-dom";
import { sendImmediateRequest } from "@/app/actions/requests";
import { useToast } from "@/hooks/use-toast";
import { Alert, AlertTitle, AlertDescription } from "@/components/ui/alert";
import Link from "next/link";

const initialState = {
  success: false,
  error: null,
  foundProviders: 0,
};

// In a real app, this would come from a shared config or database
const URGENT_SERVICE_CATEGORIES = [
    { name: "Encanador", value: "Encanador" },
    { name: "Eletricista", value: "Eletricista" },
    { name: "Chaveiro", value: "Chaveiro" },
    { name: "Diarista", value: "Diarista" },
];

function SubmitButton() {
    const { pending } = useFormStatus();
    return (
        <Button type="submit" className="w-full h-12 text-lg" variant="destructive" disabled={pending}>
            {pending ? <LoaderCircle className="mr-2 h-5 w-5 animate-spin" /> : <Send className="mr-2 h-5 w-5" />}
            Enviar Pedido Imediato
        </Button>
    )
}

export default function ImmediateRequestPage({ params }: { params: { lang: Locale } }) {
  const [dictionary, setDictionary] = useState<any>(null);
  const { toast } = useToast();
  const [state, formAction] = useFormState(sendImmediateRequest, initialState);

  useEffect(() => {
    const fetchDict = async () => {
      const d = await getDictionary(params.lang);
      setDictionary(d);
    }
    fetchDict();
  }, [params.lang]);

  useEffect(() => {
      if (state.error) {
          toast({ title: "Erro ao Enviar", description: state.error, variant: "destructive" });
      }
      // Toast on success is good, but we will also show a persistent message.
  }, [state, toast]);

  if (!dictionary) {
    return <div>Carregando...</div>;
  }
  
  if (state.success) {
      return (
        <MainLayout lang={params.lang} dictionary={dictionary}>
            <AppHeader lang={params.lang} dictionary={dictionary} showBackButton />
             <div className="p-4 max-w-2xl mx-auto space-y-6 text-center">
                <CheckCircle2 className="w-24 h-24 mx-auto text-green-500" />
                <h1 className="text-3xl font-headline">Solicitação Enviada!</h1>
                {state.foundProviders > 0 ? (
                    <p className="text-lg text-muted-foreground">
                        Sua solicitação foi enviada para <strong>{state.foundProviders}</strong> profissionais disponíveis. O primeiro a aceitar entrará em contato com você em breve pelo chat do aplicativo.
                    </p>
                ) : (
                     <p className="text-lg text-muted-foreground">
                        Não encontramos profissionais disponíveis para esta categoria no momento. Tente novamente em alguns minutos ou busque um profissional no nosso <Link href={`/${params.lang}/services`} className="underline font-bold">guia de serviços</Link> para agendar um horário.
                    </p>
                )}
                <Button asChild>
                    <Link href={`/${params.lang}/`}>Voltar para o Início</Link>
                </Button>
             </div>
        </MainLayout>
      )
  }

  return (
    <MainLayout lang={params.lang} dictionary={dictionary}>
      <AppHeader lang={params.lang} dictionary={dictionary} showBackButton />
      <div className="p-4 max-w-2xl mx-auto space-y-6">
        <CardHeader className="p-0 text-center">
            <Siren className="w-16 h-16 mx-auto text-destructive" />
            <CardTitle className="text-3xl font-headline mt-4 text-destructive">Serviço Imediato</CardTitle>
            <CardDescription>
                Seu pedido será enviado para os profissionais disponíveis mais próximos. O primeiro a aceitar entrará em contato.
            </CardDescription>
        </CardHeader>
        
        <form action={formAction} className="space-y-6">
            <Card>
                <CardHeader>
                    <CardTitle>Detalhes do Serviço</CardTitle>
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
             <div className="mt-6">
                <SubmitButton />
            </div>
        </form>
      </div>
    </MainLayout>
  );
}
