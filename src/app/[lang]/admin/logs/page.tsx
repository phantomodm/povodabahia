
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { getErrors } from "@/app/actions/logging";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion"
import { AlertTriangle } from "lucide-react";
import { format } from 'date-fns';
import { Locale } from "@/i18n-config";
import { de, es, fr, it, ja, ptBR, enUS } from 'date-fns/locale';

const localeMap: Record<string, Locale> = {
  en: enUS,
  pt: ptBR,
  es: es,
  de: de,
  fr: fr,
  it: it,
  ja: ja,
};

export default async function AdminLogsPage({ params: { lang } }: { params: { lang: Locale }}) {
    const errors = await getErrors();
    const dateLocale = localeMap[lang] || ptBR;

    return (
        <div className="p-4 md:p-6 space-y-6">
            <CardHeader className="p-0">
                <CardTitle className="text-3xl font-headline text-primary">Logs de Erro da Aplicação</CardTitle>
                <CardDescription>Revise os erros que ocorreram na aplicação para diagnosticar problemas.</CardDescription>
            </CardHeader>
             
            <Card>
                <CardContent className="pt-6">
                   {errors.length > 0 ? (
                        <Accordion type="single" collapsible className="w-full">
                            {errors.map((error: any) => (
                                <AccordionItem key={error.id} value={error.id}>
                                    <AccordionTrigger>
                                        <div className="flex items-center gap-4 text-left">
                                            <AlertTriangle className="h-5 w-5 text-destructive flex-shrink-0"/>
                                            <div>
                                                <p className="font-semibold text-base">{error.message}</p>
                                                <p className="text-sm text-muted-foreground">
                                                    {format(new Date(error.timestamp), "dd/MM/yyyy HH:mm:ss", { locale: dateLocale })}
                                                </p>
                                            </div>
                                        </div>
                                    </AccordionTrigger>
                                    <AccordionContent>
                                        <div className="p-4 bg-muted/50 rounded-md">
                                            <h4 className="font-semibold mb-2">Stack Trace:</h4>
                                            <pre className="text-xs whitespace-pre-wrap bg-background p-3 rounded-md font-mono">
                                                <code>{error.stack}</code>
                                            </pre>
                                            {Object.keys(error.context).length > 0 && (
                                                <>
                                                    <h4 className="font-semibold mt-4 mb-2">Contexto Adicional:</h4>
                                                    <pre className="text-xs whitespace-pre-wrap bg-background p-3 rounded-md font-mono">
                                                        <code>{JSON.stringify(error.context, null, 2)}</code>
                                                    </pre>
                                                </>
                                            )}
                                        </div>
                                    </AccordionContent>
                                </AccordionItem>
                            ))}
                        </Accordion>
                   ) : (
                    <div className="text-center py-12 text-muted-foreground">
                        <p>Nenhum erro registrado. Tudo parece estar funcionando bem!</p>
                    </div>
                   )}
                </CardContent>
            </Card>
        </div>
    )
}
