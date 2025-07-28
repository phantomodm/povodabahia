
import { MainLayout } from "@/components/MainLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { FileQuestion, MessageCircle, PlusCircle } from "lucide-react";
import { AppHeader } from "@/components/AppHeader";
import { Locale } from "@/i18n-config";
import { getDictionary } from "@/lib/get-dictionary";
import { Badge } from "@/components/ui/badge";

const questions = [
  {
    title: "Qual a melhor praia para ir com crianças pequenas?",
    category: "Dicas Locais",
    author: "Juliana_M",
    answers: 5,
  },
  {
    title: "Onde encontro acarajé vegano no Rio Vermelho?",
    category: "Serviços",
    author: "Carlos_V",
    answers: 2,
  },
  {
    title: "História por trás do nome da Ladeira do Pelourinho",
    category: "Cultura",
    author: "Lia_Historiadora",
    answers: 8,
  },
  {
    title: "Alguém sabe de um bom eletricista na Pituba?",
    category: "Serviços",
    author: "Pedro_R",
    answers: 3,
  },
];

export default async function ForumPage({ params: { lang } }: { params: { lang: Locale }}) {
  const dictionary = await getDictionary(lang);
  
  return (
    <MainLayout lang={lang} dictionary={dictionary}>
      <AppHeader lang={lang} dictionary={dictionary} />
      <div className="p-4 space-y-4 max-w-4xl mx-auto">
        <div className="flex justify-between items-center">
            <div>
                <h1 className="text-3xl font-headline text-primary">Saber Compartilhado</h1>
                <p className="text-muted-foreground">Pergunte, responda e aprenda com a comunidade.</p>
            </div>
            <Button className="bg-accent hover:bg-accent/90">
                <PlusCircle className="mr-2 h-5 w-5" />
                Fazer Pergunta
            </Button>
        </div>
        
        <div className="space-y-4">
            {questions.map((q) => (
                <Card key={q.title} className="hover:border-primary/50 transition-colors cursor-pointer">
                    <CardContent className="p-4">
                        <div className="flex justify-between items-start">
                            <div>
                                <Badge variant="secondary" className="mb-2">{q.category}</Badge>
                                <h3 className="font-bold text-lg">{q.title}</h3>
                                <p className="text-sm text-muted-foreground">por {q.author}</p>
                            </div>
                            <div className="flex flex-col items-center gap-1 text-muted-foreground flex-shrink-0 ml-4">
                               <MessageCircle className="h-6 w-6" />
                               <span className="font-bold text-lg">{q.answers}</span>
                               <span className="text-xs">respostas</span>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            ))}
        </div>
      </div>
    </MainLayout>
  );
}
