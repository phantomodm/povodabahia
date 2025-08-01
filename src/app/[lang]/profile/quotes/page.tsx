
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { format } from "date-fns";
import { ptBR } from 'date-fns/locale';
import { getQuotesForUser } from "@/app/actions/quotes";
import { FileText, Hourglass, CheckCircle2, AlertCircle } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";


const statusConfig = {
    pending_analysis: { text: "Em Análise", icon: Hourglass, color: "bg-yellow-500" },
    quote_sent: { text: "Orçamento Enviado", icon: FileText, color: "bg-blue-500" },
    approved: { text: "Aprovado", icon: CheckCircle2, color: "bg-green-500" },
    rejected: { text: "Rejeitado", icon: AlertCircle, color: "bg-red-500" },
    scheduled: { text: "Agendado", icon: CheckCircle2, color: "bg-green-600" },
    completed: { text: "Concluído", icon: CheckCircle2, color: "bg-primary" },
    default: { text: "Pendente", icon: Hourglass, color: "bg-gray-500" },
};


export default async function QuotesPage() {
    const { data: quotes, error } = await getQuotesForUser();

    if (error) {
        return (
            <div className="p-4 text-center text-destructive">
                <p>Ocorreu um erro ao buscar seus orçamentos: {error}</p>
            </div>
        )
    }

    return (
        <div className="p-4 md:p-8 max-w-4xl mx-auto space-y-6">
            <CardHeader className="p-0">
                <CardTitle className="text-3xl font-headline text-primary">Meus Orçamentos</CardTitle>
                <CardDescription>Acompanhe suas solicitações de serviço.</CardDescription>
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
                                            <p className="font-bold">Solicitação para {quote.providerName}</p>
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
                                        <h4 className="font-semibold mb-1">Descrição do Problema:</h4>
                                        <p className="text-sm text-muted-foreground whitespace-pre-wrap">
                                            {quote.description}
                                        </p>
                                     </div>
                                     
                                     {quote.amount && (
                                         <div>
                                            <h4 className="font-semibold mb-1">Valor Orçado:</h4>
                                            <p className="text-lg font-bold text-primary">R$ {quote.amount.toFixed(2)}</p>
                                         </div>
                                     )}

                                     <div className="flex gap-2 pt-2 border-t">
                                        <Button size="sm" disabled={quote.status !== 'quote_sent'}>Aprovar Orçamento</Button>
                                        <Button size="sm" variant="destructive" disabled={quote.status !== 'quote_sent'}>Rejeitar</Button>
                                         <Button size="sm" variant="secondary" disabled={quote.status !== 'approved'}>Agendar Serviço</Button>
                                     </div>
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
                    <p className="text-sm">Vá para a página de serviços para solicitar um.</p>
                </div>
            )}
        </div>
    )
}
