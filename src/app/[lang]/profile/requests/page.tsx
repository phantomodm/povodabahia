
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Card, CardDescription, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { format } from "date-fns";
import { ptBR } from 'date-fns/locale';
import { getRequestsForUser } from "@/app/actions/requests";
import { FileText, Hourglass, CheckCircle2, AlertCircle, Send, Siren, XCircle, Car, Wallet } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cancelImmediateRequest } from "@/app/actions/requests";
import Link from "next/link";
import { Locale } from "@/i18n-config";


const quoteStatusConfig = {
    pending_analysis: { text: "Em Análise", icon: Hourglass, color: "bg-yellow-500" },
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
    paid: { text: "Pago, Profissional a Caminho", icon: CheckCircle2, color: "bg-green-500" },
    on_route: { text: "Profissional a Caminho", icon: Car, color: "bg-blue-500" },
    completed: { text: "Concluído", icon: CheckCircle2, color: "bg-primary" },
    canceled: { text: "Cancelado", icon: XCircle, color: "bg-red-500" },
    default: { text: "Pendente", icon: Hourglass, color: "bg-gray-500" },
};


const QuoteRequestCard = ({ request }: { request: any }) => {
    const statusInfo = quoteStatusConfig[request.status as keyof typeof quoteStatusConfig] || quoteStatusConfig.default;
    return (
        <AccordionItem value={request.id} key={request.id}>
            <AccordionTrigger>
                <div className="flex justify-between w-full pr-4 text-left">
                    <div>
                        <p className="font-bold">Solicitação para {request.providerName}</p>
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
                    <h4 className="font-semibold mb-1">Descrição do Problema:</h4>
                    <p className="text-sm text-muted-foreground whitespace-pre-wrap">
                        {request.description}
                    </p>
                    </div>
                    
                    {request.amount && (
                        <div>
                        <h4 className="font-semibold mb-1">Valor Orçado:</h4>
                        <p className="text-lg font-bold text-primary">R$ {request.amount.toFixed(2)}</p>
                        </div>
                    )}

                    <div className="flex gap-2 pt-2 border-t">
                    <Button size="sm" disabled={request.status !== 'quote_sent'}>Aprovar Orçamento</Button>
                    <Button size="sm" variant="destructive" disabled={request.status !== 'quote_sent'}>Rejeitar</Button>
                        <Button size="sm" variant="secondary" disabled={request.status !== 'approved'}>Agendar Serviço</Button>
                    </div>
                </div>
            </AccordionContent>
        </AccordionItem>
    );
};


const ImmediateRequestCard = ({ request, lang }: { request: any, lang: Locale }) => {
    const statusInfo = immediateStatusConfig[request.status as keyof typeof immediateStatusConfig] || immediateStatusConfig.default;
    
    const cancelAction = cancelImmediateRequest.bind(null, request.id);

    return (
        <AccordionItem value={request.id} key={request.id}>
            <AccordionTrigger>
                <div className="flex justify-between w-full pr-4 text-left">
                    <div>
                        <p className="font-bold flex items-center gap-2"><Siren className="w-4 h-4 text-destructive" /> Pedido Imediato: {request.serviceType}</p>
                        <p className="text-sm text-muted-foreground">
                            {format(new Date(request.createdAt), "dd 'de' MMMM, yyyy 'às' HH:mm", { locale: ptBR })}
                        </p>
                    </div>
                    <div className="text-right">
                        <Badge variant={request.status === 'canceled' ? 'destructive' : 'secondary'}>
                                <statusInfo.icon className="mr-2 h-3 w-3" />
                                {statusInfo.text}
                        </Badge>
                    </div>
                </div>
            </AccordionTrigger>
            <AccordionContent>
                <div className="p-4 bg-muted/50 rounded-b-md space-y-4">
                    <div>
                        <h4 className="font-semibold mb-1">Descrição da Emergência:</h4>
                        <p className="text-sm text-muted-foreground whitespace-pre-wrap">
                            {request.description}
                        </p>
                    </div>
                    
                    {request.providerName && (
                         <div>
                            <h4 className="font-semibold mb-1">Profissional:</h4>
                            <p className="text-sm text-muted-foreground">{request.providerName}</p>
                        </div>
                    )}

                    {request.status === 'searching' && (
                        <form action={cancelAction}>
                            <Button variant="destructive" size="sm">
                                <XCircle className="mr-2 h-4 w-4" />
                                Cancelar Pedido
                            </Button>
                        </form>
                    )}

                    {request.status === 'assigned' && (
                         <Button asChild size="sm">
                            <Link href={`/${lang}/checkout/${request.id}`}>
                                <Wallet className="mr-2 h-4 w-4" />
                                Pagar para Iniciar
                            </Link>
                        </Button>
                    )}

                    {request.status === 'paid' && (
                         <div className="flex items-center gap-2 text-sm text-green-600 font-semibold p-2 bg-green-500/10 rounded-md">
                            <CheckCircle2 className="w-4 h-4"/>
                            <p>Pagamento confirmado! O profissional está a caminho.</p>
                         </div>
                    )}
                </div>
            </AccordionContent>
        </AccordionItem>
    );
};


export default async function RequestsPage({ params: { lang } }: { params: { lang: Locale } }) {
    const { data: requests, error } = await getRequestsForUser();

    if (error) {
        return (
            <div className="p-4 text-center text-destructive">
                <p>Ocorreu um erro ao buscar suas solicitações: {error}</p>
            </div>
        )
    }

    return (
        <div className="p-4 md:p-8 max-w-4xl mx-auto space-y-6">
            <CardHeader className="p-0">
                <CardTitle className="text-3xl font-headline text-primary">Minhas Solicitações</CardTitle>
                <CardDescription>Acompanhe suas solicitações de serviço, tanto as imediatas quanto os orçamentos.</CardDescription>
            </CardHeader>
            
            {requests.length > 0 ? (
                <Accordion type="single" collapsible className="w-full">
                    {requests.map((request: any) => 
                        request.type === 'immediate' 
                            ? <ImmediateRequestCard key={request.id} request={request} lang={lang} />
                            : <QuoteRequestCard key={request.id} request={request} />
                    )}
                </Accordion>
            ) : (
                <div className="text-center py-16 text-muted-foreground">
                    <FileText className="w-12 h-12 mx-auto" />
                    <p className="mt-4 font-semibold">Nenhuma solicitação encontrada.</p>
                    <p className="text-sm">Vá para a página de serviços para solicitar um orçamento ou um serviço imediato.</p>
                </div>
            )}
        </div>
    )
}
