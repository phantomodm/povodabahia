

'use client';

import { MainLayout } from "@/components/MainLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { FileQuestion, MessageCircle, PlusCircle } from "lucide-react";
import { AppHeader } from "@/components/AppHeader";
import { Locale } from "@/i18n-config";
import { getDictionary } from "@/lib/get-dictionary";
import { Badge } from "@/components/ui/badge";
import { getQuestions, createQuestion } from "@/app/actions/forum";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useLocation } from "@/hooks/use-location";
import { Skeleton } from "@/components/ui/skeleton";
import { useParams } from "next/navigation";

export default function ForumPage() {
  const params = useParams<{ lang: Locale }>();
  const lang = params ? params.lang : 'pt';
  const [dictionary, setDictionary] = useState<any>(null);
  const [questions, setQuestions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const { city, geohash, loading: locationLoading } = useLocation();

  useEffect(() => {
    async function fetchData() {
        if(locationLoading) return;
        setLoading(true);

        const [dict, questionsData] = await Promise.all([
            getDictionary(lang),
            getQuestions(geohash?.substring(0, 4)) // Filter by a broader geohash prefix
        ]);

        setDictionary(dict);
        setQuestions(questionsData);
        setLoading(false);
    }
    fetchData();
  }, [lang, locationLoading, geohash]);

  if (loading || locationLoading || !dictionary) {
    return (
      <MainLayout lang={lang} dictionary={dictionary || { nav: {} }}>
        <AppHeader lang={lang} dictionary={dictionary || { nav: {}, header: {}, profile_menu: {} }} />
        <div className="p-4 max-w-4xl mx-auto space-y-4">
          <Skeleton className="h-16 w-full" />
          {[...Array(3)].map((_, i) => <Skeleton key={i} className="h-24 w-full" />)}
        </div>
      </MainLayout>
    )
  }

  return (
    <MainLayout lang={lang} dictionary={dictionary}>
      <AppHeader lang={lang} dictionary={dictionary} />
      <div className="p-4 md:p-8 space-y-8 max-w-4xl mx-auto">
        <header className="max-w-3xl mx-auto text-center py-8">
          <MessageCircle className="w-20 h-20 mx-auto text-primary" />
          <h1 className="text-4xl md:text-5xl font-headline mt-4">Saber Compartilhado</h1>
          <p className="text-muted-foreground mt-2 text-lg">Pergunte, responda e aprenda com a comunidade em <span className="font-bold">{city}</span>.</p>
        </header>

        <div className="text-center">
             <Dialog>
                <DialogTrigger asChild>
                    <Button size="lg" className="bg-accent hover:bg-accent/90 h-12 text-lg">
                        <PlusCircle className="mr-2 h-5 w-5" />
                        Faça uma Pergunta à Comunidade
                    </Button>
                </DialogTrigger>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle className="font-headline text-2xl text-primary">Nova Pergunta</DialogTitle>
                        <DialogDescription>Compartilhe sua dúvida com a comunidade.</DialogDescription>
                    </DialogHeader>
                    <form action={createQuestion} className="space-y-4">
                        <input type="hidden" name="geohash" value={geohash?.substring(0, 4)} />
                        <div className="space-y-2">
                            <Label htmlFor="title">Título da Pergunta</Label>
                            <Input id="title" name="title" placeholder="Ex: Qual a melhor praia para..." required/>
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="category">Categoria</Label>
                            <Input id="category" name="category" placeholder="Ex: Dicas Locais, Serviços" required />
                        </div>
                         <div className="space-y-2">
                            <Label htmlFor="content">Detalhes da Pergunta (Opcional)</Label>
                            <Textarea id="content" name="content" placeholder="Forneça mais detalhes sobre a sua dúvida..." rows={4}/>
                        </div>
                        <DialogFooter>
                            <Button type="submit" className="bg-accent hover:bg-accent/90">
                                Publicar Pergunta
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>
        </div>
        
        <div className="space-y-4">
            {questions.map((q: any) => (
                <Link key={q.id} href={`/${lang}/forum/${q.id}`} className="block">
                    <Card className="hover:border-primary/50 transition-colors cursor-pointer">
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
                </Link>
            ))}
             {questions.length === 0 && (
                <div className="text-center py-16 text-muted-foreground flex flex-col items-center gap-4">
                    <FileQuestion className="w-16 h-16" />
                    <p className="font-bold text-xl">Nenhuma pergunta encontrada</p>
                    <p>Seja o primeiro a fazer uma pergunta nesta área!</p>
                </div>
            )}
        </div>
      </div>
    </MainLayout>
  );
}
