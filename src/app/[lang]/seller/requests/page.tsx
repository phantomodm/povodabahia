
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
import { getRequestsForProvider, submitQuoteToUser, acceptImmediateRequest, updateImmediateRequestStatus } from "@/app/actions/requests";
import { FileText, Hourglass, CheckCircle2, AlertCircle, LoaderCircle, Send, BrainCircuit, Wrench, Clock, Coins, Siren, MessageSquare, Car, Wallet } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { useEffect, useState } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { useFormState, useFormStatus } from "react-dom";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import Link from "next/link";


const quoteStatusConfig = {
    pending_analysis: { text: "Pendente de Análise", icon: Hourglass, color: "bg-yellow-500" },
    quote_sent: { text: "Orçamento Enviado", icon: Send, color: "bg-blue-500" },
    approved: { text: "Aprovado", icon: CheckCircle2, color: "bg-green-500" },
    rejected: { text: "Rejeitado", icon: AlertCircle, color: "bg-red-500" },
    scheduled: { text: "Agendado", icon: CheckCircle2, color: "bg-green-600" },
    completed: { text: "Concluído", icon: CheckCircle2, color: "bg-primary" },
    default: { text: "Pendente", icon: Hourglass, color: "bg-gray-500" },
};

const immediateStatusConfig = {
    searching: { text: "Buscando Profissionais", icon: Hourglass, color: "bg-yellow-500" },
    assigned: { text: "Aguardando Pagamento", icon: Wallet, color: "bg-orange-500" },
    paid: { text: "Pago, pronto para iniciar", icon: CheckCircle2, color: "bg-green-500" },
    on_route: { text: "Profissional a Caminho", icon: Car, color: "bg-blue-500" },
    completed: { text: "Concluído", icon: CheckCircle2, color: "bg-primary" },
    canceled: { text: "Cancelado", icon: XCircle, color: "bg-red-500" },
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

const QuoteRequestCard = ({ request }: { request: any }) => {
    const statusInfo = quoteStatusConfig[request.status as keyof typeof quoteStatusConfig] || quoteStatusConfig.default;
    return (
        <AccordionItem value={request.id} key={request.id}>
            <AccordionTrigger>
                <div className="flex justify-between w-full pr-4 text-left">
                    <div>
                        <p className="font-bold">Solicitação de {request.userName}</p>
                        <p className="text-sm text-muted-foreground">
                            {format(new Date(request.createdAt), "dd 'de' MMMM, yyyy", { locale: ptBR })}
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
                        {request.description}
                    </p>
                    </div>
                    
                    {request.aiEstimate && (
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
                                    <p className="font-bold">R$ {request.aiEstimate.estimatedMinPrice.toFixed(2)} - R$ {request.aiEstimate.estimatedMaxPrice.toFixed(2)}</p>
                                    <p className="text-xs text-muted-foreground">Custo Estimado</p>
                                </div>
                            </div>
                            <div className="flex items-center gap-2">
                                <Clock className="w-5 h-5 text-primary/80"/>
                                <div>
                                    <p className="font-bold">{request.aiEstimate.estimatedTime}</p>
                                    <p className="text-xs text-muted-foreground">Tempo Estimado</p>
                                </div>
                            </div>
                            <div className="flex items-center gap-2 col-span-2 md:col-span-1">
                                <Wrench className="w-5 h-5 text-primary/80"/>
                                <div>
                                        <p className="font-bold">Materiais</p>
                                        <p className="text-xs text-muted-foreground">{request.aiEstimate.potentialMaterials.join(', ')}</p>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                    )}

                    {request.status === 'pending_analysis' && (
                    <QuoteForm requestId={request.id} suggestedPrice={request.aiEstimate?.estimatedMaxPrice}/>
                    )}
                    
                    {request.amount && request.status !== 'pending_analysis' && (
                        <div>
                        <h4 className="font-semibold mb-1">Valor Orçado por Você:</h4>
                        <p className="text-lg font-bold text-primary">R$ {request.amount.toFixed(2)}</p>
                        </div>
                    )}
                </div>
            </AccordionContent>
        </AccordionItem>
    )
};


function ActionButton({ pendingText, children, ...props }: { pendingText: string } & React.ComponentProps<typeof Button>) {
    const { pending } = useFormStatus();
    return (
        <Button type="submit" disabled={pending} {...props}>
            {pending ? (
                <>
                    <LoaderCircle className="mr-2 h-4 w-4 animate-spin" />
                    {pendingText}
                </>
            ) : (
                children
            )}
        </Button>
    );
}

const ImmediateRequestCard = ({ request, lang }: { request: any, lang: string }) => {
    
    const acceptAction = acceptImmediateRequest.bind(null, request.id);
    const onRouteAction = updateImmediateRequestStatus.bind(null, request.id, 'on_route');
    const completeAction = updateImmediateRequestStatus.bind(null, request.id, 'completed');
    const statusInfo = immediateStatusConfig[request.status as keyof typeof immediateStatusConfig] || immediateStatusConfig.default;

    return (
        <Card className="bg-green-500/10 border-green-500/30">
            <CardContent className="p-4 space-y-4">
                <div className="flex justify-between items-start">
                    <div>
                        <div className="flex items-center gap-2 font-bold text-green-700">
                             <Siren className="w-5 h-5" />
                             <p>Pedido de Serviço Imediato!</p>
                        </div>
                        <p className="text-sm text-muted-foreground mt-1">
                            {request.serviceType} solicitado por {request.userName}
                        </p>
                    </div>
                    <Badge variant={request.status === 'searching' ? 'destructive' : 'secondary'}>
                        <statusInfo.icon className="mr-2 h-3 w-3" />
                        {statusInfo.text}
                    </Badge>
                </div>
                
                 <div className="mt-2 pt-2 border-t">
                    <p className="text-sm text-muted-foreground whitespace-pre-wrap">{request.description}</p>
                 </div>
                 
                {request.status === 'searching' && (
                    <form action={acceptAction}>
                        <ActionButton pendingText="Aceitando..." variant="secondary" size="sm">
                            <CheckCircle2 className="mr-2 h-4 w-4" />
                            Aceitar Serviço
                        </ActionButton>
                    </form>
                )}
                 
                 {request.status === 'assigned' && (
                     <div className="text-sm font-semibold text-orange-600 p-2 bg-orange-500/10 rounded-md flex items-center gap-2">
                        <Wallet className="w-4 h-4" />
                        <p>Aguardando pagamento do cliente para iniciar o serviço.</p>
                     </div>
                 )}
                 
                 {request.status === 'paid' && (
                    <div className="flex flex-wrap gap-2 pt-2 border-t">
                       <form action={onRouteAction}>
                            <ActionButton pendingText="Atualizando..." variant="outline" size="sm">
                                <Car className="mr-2 h-4 w-4" />
                                Marcar como 'A Caminho'
                            </ActionButton>
                        </form>
                        <Button asChild variant="outline" size="sm">
                            <Link href={`/${lang}/services/chat/${request.userId}`}>
                                <MessageSquare className="mr-2 h-4 w-4" />
                                Conversar com Cliente
                            </Link>
                        </Button>
                    </div>
                 )}
                 {request.status === 'on_route' && (
                     <div className="flex flex-wrap gap-2 pt-2 border-t">
                        <form action={completeAction}>
                            <ActionButton pendingText="Finalizando..." variant="default" size="sm">
                                <CheckCircle2 className="mr-2 h-4 w-4" />
                                Finalizar Serviço
                            </ActionButton>
                        </form>
                         <Button asChild variant="outline" size="sm">
                            <Link href={`/${lang}/services/chat/${request.userId}`}>
                                <MessageSquare className="mr-2 h-4 w-4" />
                                Conversar com Cliente
                            </Link>
                        </Button>
                     </div>
                 )}

                 {request.status === 'completed' && (
                     <p className="text-sm font-semibold text-green-600 pt-2 border-t">Serviço concluído com sucesso.</p>
                 )}

            </CardContent>
        </Card>
    );
}

export default function ProviderRequestsPage({ params }: { params: { lang: string } }) {
    const [requests, setRequests] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    
    useEffect(() => {
        const fetchRequests = async () => {
            setLoading(true);
            const { data, error: fetchError } = await getRequestsForProvider();
            if (fetchError) {
                setError(fetchError);
            } else {
                setRequests(data);
            }
            setLoading(false);
        };
        fetchRequests();
    }, []);

    const quoteRequests = requests.filter(r => r.type === 'quote');
    const immediateRequests = requests.filter(r => r.type === 'immediate');

    if (loading) {
        return (
            <div className="p-4 md:p-6 space-y-6">
                <Skeleton className="h-10 w-1/3" />
                <Skeleton className="h-4 w-2/3" />
                <div className="space-y-4 mt-6">
                    <Skeleton className="h-24 w-full" />
                    <Skeleton className="h-20 w-full" />
                    <Skeleton className="h-20 w-full" />
                </div>
            </div>
        )
    }

    if (error) {
        return (
            <div className="p-4 text-center text-destructive">
                <p>Ocorreu um erro ao buscar suas solicitações: {error}</p>
            </div>
        )
    }

    return (
        <div className="p-4 md:p-6 space-y-8">
            <div>
                <CardHeader className="p-0">
                    <CardTitle className="text-3xl font-headline text-primary">Solicitações de Clientes</CardTitle>
                    <CardDescription>Visualize e responda às solicitações de serviço dos clientes.</CardDescription>
                </CardHeader>
            </div>

            {/* Immediate Requests Section */}
            {immediateRequests.length > 0 && (
                <div className="space-y-4">
                    <h2 className="text-2xl font-headline text-destructive">Serviços Imediatos</h2>
                     {immediateRequests.map((req) => <ImmediateRequestCard key={req.id} request={req} lang={params.lang} />)}
                </div>
            )}
            
            {/* Standard Quote Requests Section */}
            <div className="space-y-4">
                 <h2 className="text-2xl font-headline">Orçamentos Pendentes</h2>
                {quoteRequests.length > 0 ? (
                    <Accordion type="single" collapsible className="w-full">
                        {quoteRequests.map((quote: any) => (
                            <QuoteRequestCard key={quote.id} request={quote} />
                        ))}
                    </Accordion>
                ) : (
                    <div className="text-center py-16 text-muted-foreground border-dashed border-2 rounded-lg">
                        <FileText className="w-12 h-12 mx-auto" />
                        <p className="mt-4 font-semibold">Nenhuma solicitação de orçamento encontrada.</p>
                        <p className="text-sm">Quando um cliente solicitar um serviço, ele aparecerá aqui.</p>
                    </div>
                )}
            </div>
        </div>
    )
}
