
'use client';

import { MainLayout } from "@/components/MainLayout";
import { AppHeader } from "@/components/AppHeader";
import { Locale } from "@/i18n-config";
import { getDictionary } from "@/lib/get-dictionary";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Upload, FileText, Send, LoaderCircle } from "lucide-react";
import { requestQuote } from "@/app/actions/services";
import { useFormState, useFormStatus } from "react-dom";
import { useEffect, useState } from "react";
import { useToast } from "@/hooks/use-toast";

type QuoteState = {
  success?: boolean;
  error?: string | null;
}

const initialState: QuoteState = {
  success: false,
  error: null,
};


function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending} className="w-full" size="lg">
      {pending ? <LoaderCircle className="mr-2 h-4 w-4 animate-spin" /> : <Send className="mr-2 h-4 w-4" />}
      Enviar Solicitação
    </Button>
  );
}


export default function QuoteRequestPage({ params }: { params: { lang: Locale, providerId: string } }) {
  const [dictionary, setDictionary] = useState<any>(null);
  const { toast } = useToast();
  const [state, formAction] = useFormState(requestQuote, initialState);

  useEffect(() => {
    const fetchDict = async () => {
      const d = await getDictionary(params.lang);
      setDictionary(d);
    }
    fetchDict();
  }, [params.lang]);

   useEffect(() => {
    if (state.error) {
      toast({
        variant: "destructive",
        title: "Erro na Solicitação",
        description: state.error,
      });
    }
    if (state.success) {
      toast({
        title: "Solicitação Enviada!",
        description: "O profissional foi notificado e você receberá o orçamento em breve.",
      });
      // Ideally, you'd reset the form here or redirect.
    }
  }, [state, toast]);


  if (!dictionary) {
    return <div>Carregando...</div>;
  }

  return (
    <MainLayout lang={params.lang} dictionary={dictionary}>
      <AppHeader lang={params.lang} dictionary={dictionary} showBackButton />
      <div className="p-4 max-w-2xl mx-auto space-y-6">
        <CardHeader className="p-0 text-center">
            <FileText className="w-16 h-16 mx-auto text-primary" />
            <CardTitle className="text-3xl font-headline mt-4">Solicitar Orçamento</CardTitle>
            <CardDescription>
                Descreva seu problema com o máximo de detalhes possível. Nossa IA ajudará a analisar sua solicitação para fornecer um orçamento mais preciso.
            </CardDescription>
        </CardHeader>
        
        <form action={formAction}>
            <input type="hidden" name="providerId" value={params.providerId} />
            <Card>
                <CardHeader>
                    <CardTitle>Detalhes do Serviço</CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                    <div className="space-y-2">
                        <Label htmlFor="problemDescription" className="text-lg font-semibold">Descreva o serviço que você precisa</Label>
                        <Textarea 
                            id="problemDescription"
                            name="problemDescription"
                            placeholder="Ex: 'Meu chuveiro não esquenta mais e a pia do banheiro está com um vazamento pequeno na base da torneira.'"
                            rows={8}
                            required
                        />
                    </div>
                     <div className="space-y-2">
                        <Label htmlFor="photos" className="text-lg font-semibold">Adicionar Fotos (Opcional)</Label>
                        <p className="text-sm text-muted-foreground">Fotos ajudam o profissional a entender melhor o problema. Esta funcionalidade está em desenvolvimento.</p>
                         <div className="border-2 border-dashed rounded-lg p-8 text-center bg-muted/50 hover:border-primary transition-colors cursor-not-allowed opacity-60">
                            <Upload className="w-12 h-12 mx-auto text-muted-foreground" />
                            <p className="mt-2 font-semibold">Arraste ou clique para enviar</p>
                            <p className="text-xs text-muted-foreground">Em breve</p>
                        </div>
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
