

'use client';

import { MainLayout } from "@/components/MainLayout";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Handshake, MessageCircle, Share2, PenSquare, BadgeCheck, Trash2, LoaderCircle, Volume2, Image as ImageIcon, Video, FileInput, Brain, Rss, ArrowRight, Newspaper } from "lucide-react";
import Image from "next/image";
import { AppHeader } from "@/components/AppHeader";
import { Locale } from "@/i18n-config";
import { getDictionary } from "@/lib/get-dictionary";
import { Badge } from "@/components/ui/badge";
import { createReport, getReports, deleteReport } from "@/app/actions/reports";
import { getPromotions } from "@/app/actions/promotions";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { SponsoredContent } from "@/components/SponsoredContent";
import { useState, useEffect, useTransition, Fragment } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { generateSpeech } from "@/ai/flows/generate-speech";
import { useParams } from "next/navigation";
import React from "react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import Link from "next/link";

const REPORT_CATEGORIES = ["Serviço Público", "Cultura", "Esporte", "Policial", "Política", "Meio Ambiente", "Turismo"];


function AudioPlayer({ textToSpeak, title }: { textToSpeak: string, title: string }) {
    const [audioDataUri, setAudioDataUri] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handlePlay = async () => {
        setIsLoading(true);
        setError(null);
        try {
            const result = await generateSpeech({ text: textToSpeak });
            setAudioDataUri(result.audioDataUri);
        } catch (err) {
            setError("Não foi possível gerar o áudio.");
            console.error(err);
        } finally {
            setIsLoading(false);
        }
    };
    
    if (audioDataUri) {
        return <audio controls autoPlay src={audioDataUri} className="w-full h-10" aria-label={`Player de áudio para o artigo: ${title}`} />;
    }

    return (
        <Button onClick={handlePlay} disabled={isLoading} variant="ghost" className="flex items-center gap-2 hover:text-accent" aria-label={`Ouvir o artigo: ${title}`}>
            {isLoading ? <LoaderCircle className="w-5 h-5 animate-spin"/> : <Volume2 className="w-5 h-5"/>}
            Ouvir
        </Button>
    );
}

function ReportSubmissionForm() {
    const [generationMode, setGenerationMode] = useState<'ai' | 'manual'>('manual');

    return (
        <form action={createReport} className="space-y-4">
            <input type="hidden" name="generationMode" value={generationMode} />

             <RadioGroup defaultValue="manual" onValueChange={(value: 'ai' | 'manual') => setGenerationMode(value)}>
                <div className="flex items-center space-x-2">
                    <RadioGroupItem value="manual" id="r-manual" />
                    <Label htmlFor="r-manual" className="font-semibold">Eu quero escrever a matéria completa</Label>
                </div>
                <div className="flex items-center space-x-2">
                    <RadioGroupItem value="ai" id="r-ai" />
                    <Label htmlFor="r-ai" className="font-semibold">Deixar a IA escrever um artigo a partir de um tópico</Label>
                </div>
            </RadioGroup>

            {generationMode === 'manual' ? (
                 <div className="space-y-2">
                    <Label htmlFor="content">Sua Matéria</Label>
                    <Textarea id="content" name="content" placeholder="Escreva sua matéria ou relato aqui..." rows={8} required/>
                </div>
            ) : (
                <div className="space-y-2">
                    <Label htmlFor="topic">Tópico do Artigo</Label>
                    <Input id="topic" name="topic" placeholder="Ex: A história do Farol da Barra" required />
                    <p className="text-xs text-muted-foreground">Nossa IA irá gerar um artigo completo, com título, parágrafos e imagem sobre este tópico.</p>
                </div>
            )}
           
             <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                    <Label htmlFor="category">Categoria</Label>
                    <Select name="category" required>
                        <SelectTrigger>
                            <SelectValue placeholder="Selecione uma categoria" />
                        </SelectTrigger>
                        <SelectContent>
                            {REPORT_CATEGORIES.map((category) => (
                                <SelectItem key={category} value={category}>{category}</SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </div>
                 <div className="space-y-2">
                    <Label htmlFor="location">Localização (Opcional)</Label>
                    <Input id="location" name="location" placeholder="Ex: Pelourinho, Farol da Barra" />
                </div>
            </div>
             <div className="space-y-2">
                <Label>Fotos / Vídeo (Opcional)</Label>
                <div className="flex gap-2 text-muted-foreground">
                    <Button variant="outline" disabled className="flex-1">
                        <ImageIcon className="mr-2 h-4 w-4"/>
                        Adicionar Foto
                    </Button>
                     <Button variant="outline" disabled className="flex-1">
                        <Video className="mr-2 h-4 w-4"/>
                        Adicionar Vídeo
                    </Button>
                </div>
             </div>
            <DialogFooter>
                 <Button type="submit" className="bg-accent hover:bg-accent/90">
                    Publicar
                </Button>
            </DialogFooter>
        </form>
    )
}

export default function JournalismPage() {
  const params = useParams<{ lang: Locale }>();
  const lang = params ? params.lang : 'pt';
  const [dictionary, setDictionary] = useState<any>(null);
  const [reports, setReports] = useState<any[]>([]);
  const [promotions, setPromotions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      setLoading(true);
      const [dict, reportsData, promotionsData] = await Promise.all([
        getDictionary(lang),
        getReports(),
        getPromotions()
      ]);
      setDictionary(dict);
      setReports(reportsData);
      setPromotions(promotionsData);
      setLoading(false);
    }
    fetchData();
  }, [lang]);
  
  if (loading || !dictionary) {
    return (
      <MainLayout lang={lang} dictionary={dictionary || { nav: {}, header: {}, profile_menu: {} }}>
        <AppHeader lang={lang} dictionary={dictionary || { nav: {}, header: {}, profile_menu: {} }} />
        <div className="p-4 max-w-4xl mx-auto space-y-4">
            <Skeleton className="h-32 w-full" />
            <Skeleton className="h-64 w-full" />
            <Skeleton className="h-64 w-full" />
        </div>
      </MainLayout>
    )
  }

  return (
    <MainLayout lang={lang} dictionary={dictionary}>
      <AppHeader lang={lang} dictionary={dictionary} />
      <div className="max-w-7xl mx-auto">
        <header className="text-center py-8 px-4">
          <Newspaper className="w-20 h-20 mx-auto text-primary" />
          <h1 className="text-4xl md:text-5xl font-headline mt-4">Repórter da Rua</h1>
          <p className="text-muted-foreground mt-2 text-lg">Crie notícias, relate problemas, escreva sobre a cultura local e compartilhe o que está acontecendo no seu bairro.</p>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 px-4">
            <main className="lg:col-span-2 space-y-6">
                <Dialog>
                    <DialogTrigger asChild>
                        <Card className="cursor-pointer hover:bg-muted/50 transition-colors">
                            <CardContent className="p-4 flex items-center gap-4">
                                <Avatar>
                                    <AvatarImage src={"https://i.pravatar.cc/150?u=current-user"} alt="Seu avatar" />
                                    <AvatarFallback>U</AvatarFallback>
                                </Avatar>
                                <div className="text-muted-foreground flex-grow">
                                    Enviar uma reportagem ou criar com IA...
                                </div>
                                <Button className="bg-accent hover:bg-accent/90">
                                    <PenSquare className="mr-2 h-5 w-5" />
                                    Publicar
                                </Button>
                            </CardContent>
                        </Card>
                    </DialogTrigger>
                    <DialogContent>
                        <DialogHeader>
                            <DialogTitle className="font-headline text-2xl text-primary">Sua Reportagem</DialogTitle>
                            <DialogDescription>Compartilhe um fato ou história com a sua comunidade.</DialogDescription>
                        </DialogHeader>
                        <ReportSubmissionForm />
                    </DialogContent>
                </Dialog>

                {reports.map((report: any, index: number) => (
                    <Fragment key={report.id}>
                        <Card className="overflow-hidden shadow-md transition-shadow hover:shadow-lg">
                            <CardHeader className="p-4">
                            <div className="flex items-center gap-3">
                                <Avatar>
                                <AvatarImage src={report.avatar} alt={`Avatar de ${report.author}`} />
                                <AvatarFallback>{report.author?.charAt(0) || 'R'}</AvatarFallback>
                                </Avatar>
                                <div>
                                <p className="font-bold">{report.author}</p>
                                <p className="text-sm text-muted-foreground">{report.handle}</p>
                                </div>
                                <Badge variant="secondary" className="ml-auto">{report.category}</Badge>
                                {report.isVerified && <BadgeCheck className="h-5 w-5 text-blue-500" aria-label="Usuário verificado" />}
                            </div>
                            </CardHeader>
                            <CardContent className="p-4 pt-0">
                            <h2 className="text-xl font-bold mb-2 font-headline" dangerouslySetInnerHTML={{ __html: report.title }}></h2>
                            <p className="whitespace-pre-wrap text-muted-foreground leading-relaxed" dangerouslySetInnerHTML={{ __html: report.summary }}></p>
                            {report.imageUrl && (
                                <div className="mt-4 rounded-lg overflow-hidden">
                                {report.status === 'processing' ? (
                                    <div className="w-full aspect-[3/2] bg-muted flex flex-col items-center justify-center rounded-lg">
                                        <LoaderCircle className="w-8 h-8 animate-spin text-muted-foreground"/>
                                        <p className="text-sm text-muted-foreground mt-2">Gerando imagem...</p>
                                    </div>
                                ) : (
                                    <Image
                                        src={report.imageUrl}
                                        alt={report.title}
                                        width={600}
                                        height={400}
                                        className="w-full h-auto object-cover rounded-lg"
                                    />
                                )}
                                </div>
                            )}
                            </CardContent>
                            <CardFooter className="p-2 flex justify-between text-muted-foreground bg-muted/50">
                                <div className="flex">
                                <AudioPlayer textToSpeak={report.summary} title={report.title} />
                                <Button variant="ghost" className="flex items-center gap-2 hover:text-primary" aria-label={`${report.comments} comentários`}>
                                    <MessageCircle className="w-5 h-5"/> {report.comments}
                                </Button>
                                <Button variant="ghost" className="flex items-center gap-2 hover:text-accent">
                                    <Share2 className="w-5 h-5"/> Compartilhar
                                </Button>
                                </div>
                                <form action={deleteReport.bind(null, report.id)}>
                                <Button variant="ghost" size="icon" type="submit" aria-label="Deletar reportagem">
                                    <Trash2 className="w-4 h-4 text-red-500" />
                                </Button>
                                </form>
                            </CardFooter>
                        </Card>
                         {/* Interleave ads on mobile only */}
                        <div className="lg:hidden">
                            {index > 0 && index % 3 === 0 && promotions[Math.floor(index / 3)] && (
                                 <SponsoredContent lang={lang} promotion={promotions[Math.floor(index / 3)]} />
                            )}
                        </div>
                    </Fragment>
                ))}
            </main>
            <aside className="lg:col-span-1 space-y-6 hidden lg:block">
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2"><Rss className="w-5 h-5"/>Populares</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        {reports.slice(0, 4).map((report: any) => (
                             <Link key={report.id} href="#" className="block group">
                                <div className="flex items-start gap-3">
                                    <Image 
                                        src={report.imageUrl || 'https://placehold.co/80x80'}
                                        alt={report.title}
                                        width={80}
                                        height={80}
                                        className="w-20 h-20 object-cover rounded-md"
                                    />
                                    <div>
                                        <p className="font-semibold text-sm leading-tight group-hover:text-primary transition-colors">{report.title}</p>
                                        <p className="text-xs text-muted-foreground mt-1">{report.category}</p>
                                    </div>
                                </div>
                            </Link>
                        ))}
                         <Button variant="outline" className="w-full">
                            Ver todas as notícias <ArrowRight className="ml-2 h-4 w-4"/>
                        </Button>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader>
                        <CardTitle>Patrocinado</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        {promotions.slice(0, 3).length > 0 ? (
                            promotions.slice(0, 3).map((promo: any) => (
                                <SponsoredContent key={promo.id} lang={lang} promotion={promo} />
                            ))
                        ) : (
                            <p className="text-sm text-muted-foreground">Nenhum conteúdo patrocinado no momento.</p>
                        )}
                    </CardContent>
                </Card>
            </aside>
        </div>
      </div>
    </MainLayout>
  );
}
