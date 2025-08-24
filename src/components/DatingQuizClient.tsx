
'use client';

import { useFeatureFlag } from "@/hooks/use-feature-flag";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion"
import { RadioGroup, RadioGroupItem } from "./ui/radio-group";
import { Label } from "./ui/label";
import { Button } from "./ui/button";
import { useState, useTransition, useEffect } from "react";
import { saveQuizAnswers } from "@/app/actions/users";
import { useToast } from "./ui/use-toast";
import { LoaderCircle, Sparkles } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { Skeleton } from "./ui/skeleton";

type QuizOption = {
    id: string;
    text: string;
}

type QuizQuestion = {
    id: string;
    text: string;
    options: QuizOption[];
}

type Quiz = {
    id: string;
    title: string;
    description: string;
    questions: QuizQuestion[];
}


export function DatingQuizClient({ dictionary, lang }: { dictionary: any, lang: string }) {
    const quizzesJson = useFeatureFlag('dating_quizzes_json') as string;
    const [quizzes, setQuizzes] = useState<Quiz[]>([]);
    const { profile, loading: authLoading } = useAuth();
    const [answers, setAnswers] = useState<Record<string, string>>({});
    const [isPending, startTransition] = useTransition();
    const { toast } = useToast();
    
    useEffect(() => {
        if (quizzesJson && typeof quizzesJson === 'string') {
            try {
                setQuizzes(JSON.parse(quizzesJson));
            } catch (e) {
                console.error("Failed to parse quizzes JSON from Remote Config", e);
            }
        }
    }, [quizzesJson]);

    useEffect(() => {
        if (profile?.quizAnswers) {
            setAnswers(profile.quizAnswers);
        }
    }, [profile]);
    
    const handleAnswerChange = (questionId: string, optionId: string) => {
        setAnswers(prev => ({ ...prev, [questionId]: optionId }));
    }

    const handleSubmit = (quizId: string, questions: QuizQuestion[]) => {
        startTransition(async () => {
            const quizAnswers = questions.reduce((acc, q) => {
                if (answers[q.id]) {
                    acc[q.id] = answers[q.id];
                }
                return acc;
            }, {} as Record<string, string>);

            const result = await saveQuizAnswers(quizAnswers);
            if (result.error) {
                toast({ title: 'Erro ao Salvar', description: result.error, variant: 'destructive' });
            } else {
                toast({ title: 'Respostas Salvas!', description: 'Suas respostas foram salvas e serão usadas para encontrar melhores matches.' });
            }
        });
    };

    if (authLoading) {
        return <div className="p-4"><Skeleton className="h-64 w-full" /></div>
    }

    return (
        <div className="space-y-6">
             <Card className="bg-primary/10 border-primary/30">
                <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-primary">
                        <Sparkles />
                        Melhore Seus Matches
                    </CardTitle>
                    <CardDescription>
                        Responda aos questionários para nos ajudar a entender melhor sua personalidade e encontrar pessoas mais compatíveis com você.
                    </CardDescription>
                </CardHeader>
            </Card>

            <Accordion type="single" collapsible className="w-full" defaultValue={quizzes[0]?.id}>
                 {quizzes.map((quiz) => (
                    <AccordionItem value={quiz.id} key={quiz.id}>
                        <AccordionTrigger>
                            <div className="text-left">
                                <p className="font-bold text-lg">{quiz.title}</p>
                                <p className="text-sm text-muted-foreground">{quiz.description}</p>
                            </div>
                        </AccordionTrigger>
                        <AccordionContent>
                           <div className="p-4 bg-muted/50 rounded-b-md space-y-8">
                                {quiz.questions.map((q, index) => (
                                    <div key={q.id}>
                                        <p className="font-semibold">{index + 1}. {q.text}</p>
                                        <RadioGroup 
                                            className="mt-2 space-y-1"
                                            value={answers[q.id] || ''}
                                            onValueChange={(value) => handleAnswerChange(q.id, value)}
                                        >
                                            {q.options.map(opt => (
                                                <div key={opt.id} className="flex items-center space-x-2 p-2 rounded-md hover:bg-background">
                                                    <RadioGroupItem value={opt.id} id={`${q.id}-${opt.id}`} />
                                                    <Label htmlFor={`${q.id}-${opt.id}`}>{opt.text}</Label>
                                                </div>
                                            ))}
                                        </RadioGroup>
                                    </div>
                                ))}
                                <Button onClick={() => handleSubmit(quiz.id, quiz.questions)} disabled={isPending}>
                                    {isPending && <LoaderCircle className="mr-2 h-4 w-4 animate-spin" />}
                                    Salvar Respostas
                                </Button>
                           </div>
                        </AccordionContent>
                    </AccordionItem>
                 ))}
            </Accordion>
        </div>
    )
}

