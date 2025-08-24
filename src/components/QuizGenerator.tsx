
'use client';

import { useState, useTransition } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Label } from './ui/label';
import { Input } from './ui/input';
import { Button } from './ui/button';
import { Alert, AlertDescription, AlertTitle } from './ui/alert';
import { BrainCircuit, Check, CheckCircle2, LoaderCircle, Sparkles } from 'lucide-react';
import { generateDatingQuiz } from '@/ai/flows/generate-dating-quiz';
import { useToast } from './ui/use-toast';
import { updateRemoteConfigSettings, getRemoteConfigSettings } from '@/app/actions/settings';
import { RadioGroup, RadioGroupItem } from './ui/radio-group';
import { Skeleton } from './ui/skeleton';

export function QuizGenerator() {
    const [topic, setTopic] = useState('');
    const [generatedQuiz, setGeneratedQuiz] = useState<any>(null);
    const [isGenerating, startGeneration] = useTransition();
    const [isSaving, startSaving] = useTransition();
    const { toast } = useToast();

    const handleGenerate = () => {
        if (!topic.trim()) {
            toast({ title: "O tópico não pode estar vazio.", variant: 'destructive' });
            return;
        }

        startGeneration(async () => {
            setGeneratedQuiz(null);
            try {
                const result = await generateDatingQuiz({ topic });
                setGeneratedQuiz(result);
                toast({ title: "Quiz gerado com sucesso!", description: "Revise o quiz abaixo antes de salvá-lo." });
            } catch (error) {
                console.error("Quiz generation failed:", error);
                toast({ title: "Erro ao gerar quiz", description: "Não foi possível gerar o quiz. Tente novamente.", variant: 'destructive' });
            }
        });
    };

    const handleSave = () => {
        if (!generatedQuiz) {
            toast({ title: "Nenhum quiz gerado para salvar.", variant: 'destructive' });
            return;
        }
        
        startSaving(async () => {
            try {
                // 1. Fetch the current config
                const { parameters, error: fetchError } = await getRemoteConfigSettings();
                if(fetchError) throw new Error(fetchError);

                // 2. Parse the existing quizzes
                const currentQuizzesJson = parameters.dating_quizzes_json?.defaultValue?.value;
                const currentQuizzes = currentQuizzesJson ? JSON.parse(currentQuizzesJson) : [];

                // 3. Add the new quiz
                const updatedQuizzes = [...currentQuizzes, generatedQuiz];

                // 4. Update the remote config
                const result = await updateRemoteConfigSettings({
                    dating_quizzes_json: JSON.stringify(updatedQuizzes, null, 2)
                });
                
                if (result.error) {
                    throw new Error(result.error);
                }

                toast({ title: "Quiz salvo!", description: "O novo quiz agora está disponível para os usuários." });
                setGeneratedQuiz(null);
                setTopic('');
            } catch (error) {
                console.error("Failed to save quiz to Remote Config:", error);
                const errorMessage = error instanceof Error ? error.message : "Um erro desconhecido ocorreu.";
                toast({ title: "Erro ao salvar quiz", description: errorMessage, variant: 'destructive' });
            }
        });
    }

    return (
        <div className="space-y-4">
            <div className="flex flex-col sm:flex-row gap-2 items-end">
                <div className="space-y-2 w-full">
                    <Label htmlFor="quiz-topic">Tópico do Quiz</Label>
                    <Input
                        id="quiz-topic"
                        value={topic}
                        onChange={(e) => setTopic(e.target.value)}
                        placeholder="Ex: Resolução de Conflitos, Preferências de Fim de Semana"
                    />
                </div>
                <Button onClick={handleGenerate} disabled={isGenerating} className="w-full sm:w-auto">
                    {isGenerating ? <LoaderCircle className="mr-2 h-4 w-4 animate-spin" /> : <Sparkles className="mr-2 h-4 w-4" />}
                    Gerar Quiz
                </Button>
            </div>

             {isGenerating && (
                <Card>
                    <CardHeader>
                        <Skeleton className="h-6 w-3/4" />
                        <Skeleton className="h-4 w-1/2" />
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <Skeleton className="h-5 w-full" />
                         <div className="space-y-2 pl-4">
                           <Skeleton className="h-5 w-5/6" />
                           <Skeleton className="h-5 w-4/6" />
                           <Skeleton className="h-5 w-5/6" />
                           <Skeleton className="h-5 w-3/6" />
                        </div>
                    </CardContent>
                </Card>
             )}


            {generatedQuiz && (
                <Card className="border-primary/50">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                           <BrainCircuit className="w-6 h-6 text-primary" />
                           Pré-visualização do Quiz
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-6">
                        <Alert>
                            <AlertTitle>{generatedQuiz.title}</AlertTitle>
                            <AlertDescription>{generatedQuiz.description}</AlertDescription>
                        </Alert>
                        <div>
                             <p className="font-semibold">{generatedQuiz.questions[0].text}</p>
                             <RadioGroup className="mt-2 space-y-1" disabled>
                                {generatedQuiz.questions[0].options.map((opt: any) => (
                                    <div key={opt.id} className="flex items-center space-x-2 p-2 rounded-md">
                                        <RadioGroupItem value={opt.id} id={opt.id} />
                                        <Label htmlFor={opt.id}>{opt.text}</Label>
                                    </div>
                                ))}
                            </RadioGroup>
                        </div>
                         <Button onClick={handleSave} disabled={isSaving} className="w-full sm:w-auto">
                            {isSaving ? <LoaderCircle className="mr-2 h-4 w-4 animate-spin" /> : <Check className="mr-2 h-4 w-4" />}
                            Aprovar e Adicionar ao App
                        </Button>
                    </CardContent>
                </Card>
            )}
        </div>
    );
}
