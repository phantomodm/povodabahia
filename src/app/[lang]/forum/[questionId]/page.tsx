
import { MainLayout } from "@/components/MainLayout";
import { AppHeader } from "@/components/AppHeader";
import { Locale } from "@/i18n-config";
import { getDictionary } from "@/lib/get-dictionary";
import { getQuestionById, createAnswer, upvoteAnswer, downvoteAnswer } from "@/app/actions/forum";
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { ThumbsUp, ThumbsDown, Send } from "lucide-react";
import { Separator } from "@/components/ui/separator";
import { Label } from "@/components/ui/label";

export default async function QuestionDetailPage({ params: { lang, questionId } }: { params: { lang: Locale, questionId: string }}) {
  const dictionary = await getDictionary(lang);
  const question = await getQuestionById(questionId);

  if (!question) {
    return (
      <MainLayout lang={lang} dictionary={dictionary}>
        <AppHeader lang={lang} dictionary={dictionary} showBackButton />
        <div className="p-4 text-center">
          <p>Pergunta não encontrada.</p>
        </div>
      </MainLayout>
    );
  }
  
  const questionDate = question.createdAt.toDate().toLocaleDateString('pt-BR', {
    day: '2-digit', month: 'long', year: 'numeric'
  });

  return (
    <MainLayout lang={lang} dictionary={dictionary}>
      <AppHeader lang={lang} dictionary={dictionary} showBackButton />
      <div className="p-4 max-w-4xl mx-auto space-y-6">
        {/* Question Card */}
        <Card>
            <CardHeader>
                <Badge variant="secondary" className="w-fit">{question.category}</Badge>
                <CardTitle className="text-3xl font-headline mt-2">{question.title}</CardTitle>
                <div className="flex items-center gap-2 text-sm text-muted-foreground pt-2">
                    <Avatar className="h-6 w-6">
                        <AvatarImage src={question.authorAvatar} />
                        <AvatarFallback>{question.author.charAt(0)}</AvatarFallback>
                    </Avatar>
                    <span>Postado por <strong>{question.author}</strong> em {questionDate}</span>
                </div>
            </CardHeader>
            {question.content && (
                <>
                    <Separator />
                    <CardContent className="pt-6">
                        <p className="whitespace-pre-wrap">{question.content}</p>
                    </CardContent>
                </>
            )}
        </Card>

        {/* Answers Section */}
        <div className="space-y-4">
            <h2 className="text-2xl font-headline text-primary">{question.answers.length} Respostas</h2>

            {question.answers.map((answer: any) => {
                 const answerDate = answer.createdAt.toDate().toLocaleDateString('pt-BR', {
                    day: 'numeric', month: 'long'
                });
                return (
                    <Card key={answer.id} className="overflow-hidden">
                        <div className="flex">
                            <div className="p-4 flex flex-col items-center justify-start space-y-2 bg-muted/50">
                                <form action={upvoteAnswer}>
                                    <input type="hidden" name="questionId" value={questionId} />
                                    <input type="hidden" name="answerId" value={answer.id} />
                                    <Button variant="ghost" size="icon" className="h-8 w-8" type="submit">
                                        <ThumbsUp className="h-5 w-5" />
                                    </Button>
                                </form>
                                <span className="font-bold text-lg">{answer.upvotes - answer.downvotes}</span>
                                <form action={downvoteAnswer}>
                                    <input type="hidden" name="questionId" value={questionId} />
                                    <input type="hidden" name="answerId" value={answer.id} />
                                    <Button variant="ghost" size="icon" className="h-8 w-8" type="submit">
                                        <ThumbsDown className="h-5 w-5" />
                                    </Button>
                                </form>
                            </div>
                            <div className="flex-grow p-4">
                                <div className="flex items-center gap-3 text-sm mb-2">
                                    <Avatar className="h-8 w-8">
                                        <AvatarImage src={answer.authorAvatar} />
                                        <AvatarFallback>{answer.author.charAt(0)}</AvatarFallback>
                                    </Avatar>
                                    <div>
                                        <p className="font-bold">{answer.author}</p>
                                        <p className="text-muted-foreground">respondeu em {answerDate}</p>
                                    </div>
                                </div>
                                <p className="whitespace-pre-wrap text-muted-foreground">{answer.content}</p>
                            </div>
                        </div>
                    </Card>
                )
            })}
        </div>

        {/* New Answer Form */}
        <Card>
            <CardHeader>
                <CardTitle className="text-2xl font-headline">Deixe sua Resposta</CardTitle>
            </CardHeader>
            <CardContent>
                <form action={createAnswer} className="space-y-4">
                    <input type="hidden" name="questionId" value={questionId} />
                    <div className="space-y-2">
                        <Label htmlFor="answerContent" className="sr-only">Conteúdo da resposta</Label>
                        <Textarea id="answerContent" name="answerContent" placeholder="Compartilhe seu conhecimento..." rows={5} required />
                    </div>
                    <div className="flex justify-end">
                        <Button type="submit" className="bg-accent hover:bg-accent/90">
                           <Send className="mr-2 h-4 w-4" />
                            Publicar Resposta
                        </Button>
                    </div>
                </form>
            </CardContent>
        </Card>

      </div>
    </MainLayout>
  );
}

    