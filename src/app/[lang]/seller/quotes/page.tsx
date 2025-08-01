
'use client';

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { format } from "date-fns";
import { ptBR } from 'date-fns/locale';
import { getQuotesForProvider, submitQuoteToUser } from "@/app/actions/quotes";
import { FileText, Hourglass, CheckCircle2, AlertCircle, LoaderCircle, Send, BrainCircuit, Wrench, Clock, Coins } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { useEffect, useState } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { useFormState, useFormStatus } from "react-dom";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";


const statusConfig = {
    pending_analysis: { text: "Pendente de Análise", icon: Hourglass, color: "bg-yellow-500" },
    quote_sent: { text: "Orçamento Enviado", icon: Send, color: "bg-blue-500" },
    approved: { text: "Aprovado", icon: CheckCircle2, color: "bg-green-500" },
    rejected: { text: "Rejeitado", icon: AlertCircle, color: "bg-red-500" },
    scheduled: { text: "Agendado", icon: CheckCircle2, color: "bg-green-600" },
    completed: { text: "Concluído", icon: CheckCircle2, color: "bg-primary" },
    default: { text: "Pendente", icon: Hourglass, color: "bg-gray-500" },
};


function SubmitQuoteButton() {
    const { pending } = useFormStatus();
    return (
        <Button type="submit" disabled={pending}>
            {pending ? <LoaderCircle className="mr-2 h-4 w-4 animate-spin" /> : <Send className="mr-2 h-4 w-4" />}
            Enviar Orçamento
        </Button>
    )
}

function QuoteForm({ requestId, suggestedPrice }: { requestId: string, suggestedPrice?: number }) {
    const { toast } = useToast();
    const [state, formAction] = useFormState(submitQuoteToUser, { success: false, error: null });

    useEffect(() => {
        if (state.error) {
            toast({ variant: 'destructive', title: 'Erro ao Enviar', description: state.error });
        }
        if (state.success) {
            toast({ title: 'Orçamento Enviado!', description: 'O cliente foi notificado.' });
        }
    }, [state, toast]);


    return (
        <form action={formAction} className="flex items-end gap-2 pt-4 border-t mt-4">
            <input type="hidden" name="requestId" value={requestId} />
            <div className="grow space-y-1">
                <Label htmlFor={`amount-${requestId}`} className="text-xs">Valor do Orçamento (R$)</Label>
                <Input
                    id={`amount-${requestId}`}
                    name="amount"
                    type="number"
                    step="0.01"
                    placeholder={`Sugestão: R$ ${suggestedPrice?.toFixed(2)}`}
                    required
                />
            </div>
            <SubmitQuoteButton />
        </form>
    );
}


export default function ProviderQuotesPage() {
    const [quotes, setQuotes] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    
    useEffect(() => {
        const fetchQuotes = async () => {
            setLoading(true);
            const { data, error: fetchError } = await getQuotesForProvider();
            if (fetchError) {
                setError(fetchError);
            } else {
                setQuotes(data);
            }
            setLoading(false);
        };
        fetchQuotes();
    }, []);

    if (loading) {
        return (
            <div className="p-4 md:p-6 space-y-6">
                <Skeleton className="h-10 w-1/3" />
                <Skeleton className="h-4 w-2/3" />
                <div className="space-y-4 mt-6">
                    <Skeleton className="h-20 w-full" />
                    <Skeleton className="h-20 w-full" />
                    <Skeleton className="h-20 w-full" />
                </div>
            </div>
        )
    }

    if (error) {
        return (
            <div className="p-4 text-center text-destructive">
                <p>Ocorreu um erro ao buscar seus orçamentos: {error}</p>
            </div>
        )
    }

    return (
        <div className="p-4 md:p-6 space-y-6">
            <CardHeader className="p-0">
                <CardTitle className="text-3xl font-headline text-primary">Solicitações de Orçamento</CardTitle>
                <CardDescription>Visualize e responda às solicitações de serviço dos clientes.</CardDescription>
            </CardHeader>
            
            {quotes.length > 0 ? (
                <Accordion type="single" collapsible className="w-full">
                    {quotes.map((quote: any) => {
                        const statusInfo = statusConfig[quote.status as keyof typeof statusConfig] || statusConfig.default;
                        return (
                            <AccordionItem value={quote.id} key={quote.id}>
                                <AccordionTrigger>
                                    <div className="flex justify-between w-full pr-4 text-left">
                                        <div>
                                            <p className="font-bold">Solicitação de {quote.userName}</p>
                                            <p className="text-sm text-muted-foreground">
                                                {format(new Date(quote.createdAt), "dd 'de' MMMM, yyyy", { locale: ptBR })}
                                            </p>
                                        </div>
                                        <div className="text-right">
                                            <Badge>
                                                 <statusInfo.icon className="mr-2 h-3 w-3" />
                                                 {statusInfo.text}
                                            </Badge>
                                        </div>
                                    </div>
                                </AccordionTrigger>
                                <AccordionContent>
                                   <div className="p-4 bg-muted/50 rounded-b-md space-y-4">
                                     <div>
                                        <h4 className="font-semibold mb-1">Descrição do Cliente:</h4>
                                        <p className="text-sm text-muted-foreground whitespace-pre-wrap">
                                            {quote.description}
                                        </p>
                                     </div>
                                     
                                     {quote.aiEstimate && (
                                        <Card className="bg-primary/5 border-primary/20">
                                            <CardHeader className="pb-2">
                                                <CardTitle className="text-base flex items-center gap-2 text-primary">
                                                   <BrainCircuit className="w-5 h-5" />
                                                   Análise da IA
                                                </CardTitle>
                                            </CardHeader>
                                            <CardContent className="text-sm grid grid-cols-2 md:grid-cols-3 gap-4">
                                                <div className="flex items-center gap-2">
                                                    <Coins className="w-5 h-5 text-primary/80"/>
                                                    <div>
                                                        <p className="font-bold">R$ {quote.aiEstimate.estimatedMinPrice.toFixed(2)} - R$ {quote.aiEstimate.estimatedMaxPrice.toFixed(2)}</p>
                                                        <p className="text-xs text-muted-foreground">Custo Estimado</p>
                                                    </div>
                                                </div>
                                                <div className="flex items-center gap-2">
                                                    <Clock className="w-5 h-5 text-primary/80"/>
                                                    <div>
                                                        <p className="font-bold">{quote.aiEstimate.estimatedTime}</p>
                                                        <p className="text-xs text-muted-foreground">Tempo Estimado</p>
                                                    </div>
                                                </div>
                                                <div className="flex items-center gap-2 col-span-2 md:col-span-1">
                                                    <Wrench className="w-5 h-5 text-primary/80"/>
                                                    <div>
                                                         <p className="font-bold">Materiais</p>
                                                         <p className="text-xs text-muted-foreground">{quote.aiEstimate.potentialMaterials.join(', ')}</p>
                                                    </div>
                                                </div>
                                            </CardContent>
                                        </Card>
                                     )}

                                     {quote.status === 'pending_analysis' && (
                                        <QuoteForm requestId={quote.id} suggestedPrice={quote.aiEstimate?.estimatedMaxPrice}/>
                                     )}
                                     
                                     {quote.amount && quote.status !== 'pending_analysis' && (
                                         <div>
                                            <h4 className="font-semibold mb-1">Valor Orçado por Você:</h4>
                                            <p className="text-lg font-bold text-primary">R$ {quote.amount.toFixed(2)}</p>
                                         </div>
                                     )}
                                   </div>
                                </AccordionContent>
                            </AccordionItem>
                        )
                    })}
                </Accordion>
            ) : (
                <div className="text-center py-16 text-muted-foreground">
                    <FileText className="w-12 h-12 mx-auto" />
                    <p className="mt-4 font-semibold">Nenhuma solicitação de orçamento encontrada.</p>
                    <p className="text-sm">Quando um cliente solicitar um serviço, ele aparecerá aqui.</p>
                </div>
            )}
        </div>
    )
}
