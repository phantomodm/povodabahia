
"use client";

import { useState, useTransition, useEffect } from "react";
import Image from 'next/image';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "./ui/card";
import { Button } from "./ui/button";
import { LoaderCircle, ArrowLeft, ArrowRight, Camera, Sparkles } from "lucide-react";
import type { getDictionary } from "@/lib/get-dictionary";
import { updateUserProfile } from "@/app/actions/users";
import { useToast } from "./ui/use-toast";
import { Textarea } from "./ui/textarea";
import { Label } from "./ui/label";
import { Input } from "./ui/input";
import { RadioGroup, RadioGroupItem } from "./ui/radio-group";
import { Badge } from "./ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import Joyride, { Step, CallBackProps } from 'react-joyride';

const TOTAL_STEPS = 5;

const ALL_INTERESTS = [
    "Praia", "Música ao Vivo", "Culinária", "Arte e Cultura", "Dança", "Esportes",
    "Trilhas", "Fotografia", "Cinema", "Viajar", "Leitura", "Tecnologia"
];

const RELATIONSHIP_STATUSES = [
    "Solteiro(a)", "Divorciado(a)", "Viúvo(a)", "Em um relacionamento aberto", "Pai/Mãe solteiro(a)"
]

export function DatingOnboarding({ dictionary }: { dictionary: Awaited<ReturnType<typeof getDictionary>> }) {
    const [step, setStep] = useState(1);
    const [isPending, startTransition] = useTransition();
    const { toast } = useToast();
    const t = dictionary.dating.onboarding;

    const [formData, setFormData] = useState({
        photos: [] as string[],
        datingBio: "",
        age: 18,
        gender: "female",
        interestedIn: "male",
        datingUsername: "",
        relationshipStatus: "",
        interests: [] as string[],
    });

    const [runTour, setRunTour] = useState(false);

     useEffect(() => {
        setRunTour(true);
    }, []);

    const tourSteps: Step[] = [
        {
            target: '#step-1-photos',
            content: 'Comece adicionando suas melhores fotos. A primeira será sua foto de perfil principal.',
            disableBeacon: true,
        },
        {
            target: '#step-2-bio',
            content: 'Escreva uma biografia cativante para que os outros saibam mais sobre você.',
        },
        {
            target: '#step-3-info',
            content: 'Preencha suas informações básicas. Isso nos ajuda a encontrar melhores correspondências.',
        },
         {
            target: '#step-4-preferences',
            content: 'Diga-nos quem você gostaria de conhecer.',
        },
        {
            target: '#step-5-interests',
            content: 'Selecione seus interesses para que possamos conectar você com pessoas que compartilham de suas paixões.',
        },
    ];

    const handleJoyrideCallback = (data: CallBackProps) => {
        const { status } = data;
        const finishedStatuses: string[] = ['finished', 'skipped'];

        if (finishedStatuses.includes(status)) {
            setRunTour(false);
        }
    };
    
    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement> | { name: string; value: string }) => {
        const { name, value } = 'target' in e ? e.target : e;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleInterestToggle = (interest: string) => {
        setFormData(prev => {
            const newInterests = prev.interests.includes(interest)
                ? prev.interests.filter(i => i !== interest)
                : [...prev.interests, interest];
            return { ...prev, interests: newInterests };
        });
    };
    
    const handlePhotoUpload = () => {
        // This is a placeholder for a real file upload integration.
        // In a real app, this would open a file dialog and upload to a service like Firebase Storage.
        if (formData.photos.length >= 5) {
            toast({ title: "Limite de fotos atingido.", variant: "destructive" });
            return;
        }
        const placeholderUrl = `https://placehold.co/600x800?text=${formData.photos.length + 1}`;
        setFormData(prev => ({ ...prev, photos: [...prev.photos, placeholderUrl] }));
        toast({ title: "Foto adicionada!" });
    };

    const handleSubmit = () => {
        startTransition(async () => {
            const formPayload = new FormData();
            Object.entries(formData).forEach(([key, value]) => {
                if (Array.isArray(value)) {
                    value.forEach(item => formPayload.append(key, item));
                } else if (value) {
                    formPayload.append(key, String(value));
                }
            });

            const result = await updateUserProfile(formPayload);
            if (result.error) {
                toast({ title: "Erro ao salvar perfil", description: result.error, variant: "destructive" });
            } else {
                toast({ title: "Perfil salvo com sucesso!", description: "Você está pronto para encontrar conexões!" });
                setStep(step + 1); // Move to a "completed" view
            }
        });
    };

    const nextStep = () => setStep(s => Math.min(s + 1, TOTAL_STEPS));
    const prevStep = () => setStep(s => Math.max(1, s - 1));

    const renderStep = () => {
        switch (step) {
            case 1:
                return (
                     <CardContent className="space-y-4" id="step-1-photos">
                        <h3 className="font-semibold text-center">{t.step1.photo_title}</h3>
                        <p className="text-center text-sm text-muted-foreground">{t.step1.photo_desc}</p>
                        <div className="grid grid-cols-3 gap-2">
                           {formData.photos.map(photo => (
                               <Image key={photo} src={photo} alt="User photo" width={100} height={150} className="rounded-md object-cover aspect-[2/3]"/>
                           ))}
                           {formData.photos.length < 5 && (
                                <button type="button" onClick={handlePhotoUpload} className="flex flex-col items-center justify-center aspect-[2/3] border-2 border-dashed rounded-md hover:bg-muted">
                                    <Camera className="w-8 h-8 text-muted-foreground"/>
                                    <span className="text-xs text-muted-foreground">{t.step1.add_photo}</span>
                                </button>
                           )}
                        </div>
                    </CardContent>
                );
            case 2:
                 return (
                     <CardContent className="space-y-4" id="step-2-bio">
                        <div className="space-y-2">
                            <Label htmlFor="datingBio">{t.step2.bio_title}</Label>
                             <p className="text-sm text-muted-foreground">{t.step2.bio_desc}</p>
                            <Textarea id="datingBio" name="datingBio" value={formData.datingBio} onChange={handleInputChange} rows={6} placeholder={t.step2.bio_placeholder} required minLength={20}/>
                        </div>
                    </CardContent>
                );
            case 3:
                 return (
                    <CardContent className="space-y-6" id="step-3-info">
                        <div className="space-y-2">
                            <Label htmlFor="age">{t.step3.info_title}</Label>
                            <p className="text-sm text-muted-foreground">{t.step3.info_desc}</p>
                        </div>
                        <div className="space-y-2">
                           <Label htmlFor="datingUsername">{t.step3.username_label}</Label>
                           <Input type="text" id="datingUsername" name="datingUsername" value={formData.datingUsername} onChange={handleInputChange} placeholder={t.step3.username_placeholder} required />
                        </div>
                         <div className="space-y-2">
                           <Label htmlFor="relationshipStatus">{t.step3.status_label}</Label>
                            <Select name="relationshipStatus" value={formData.relationshipStatus} onValueChange={(value) => handleInputChange({name: 'relationshipStatus', value})} required>
                                <SelectTrigger>
                                    <SelectValue placeholder={t.step3.status_placeholder} />
                                </SelectTrigger>
                                <SelectContent>
                                    {RELATIONSHIP_STATUSES.map(status => (
                                        <SelectItem key={status} value={status}>{status}</SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="space-y-2">
                           <Label htmlFor="age">{t.step3.age_label}</Label>
                           <Input type="number" id="age" name="age" value={formData.age} onChange={handleInputChange} required/>
                        </div>
                     </CardContent>
                );
            case 4:
                 return (
                    <CardContent className="space-y-6" id="step-4-preferences">
                        <div className="space-y-2">
                            <Label>{t.step3.gender_label}</Label>
                            <RadioGroup name="gender" value={formData.gender} onValueChange={(value) => handleInputChange({name: 'gender', value})}>
                                <div className="flex items-center space-x-2"><RadioGroupItem value="male" id="male" /><Label htmlFor="male">{t.step3.gender_male}</Label></div>
                                <div className="flex items-center space-x-2"><RadioGroupItem value="female" id="female" /><Label htmlFor="female">{t.step3.gender_female}</Label></div>
                            </RadioGroup>
                        </div>
                        <div className="space-y-2">
                             <Label>{t.step3.interested_in_label}</Label>
                            <RadioGroup name="interestedIn" value={formData.interestedIn} onValueChange={(value) => handleInputChange({name: 'interestedIn', value})}>
                                <div className="flex items-center space-x-2"><RadioGroupItem value="male" id="int-male" /><Label htmlFor="int-male">{t.step3.interested_in_male}</Label></div>
                                <div className="flex items-center space-x-2"><RadioGroupItem value="female" id="int-female" /><Label htmlFor="int-female">{t.step3.interested_in_female}</Label></div>
                                <div className="flex items-center space-x-2"><RadioGroupItem value="everyone" id="int-everyone" /><Label htmlFor="int-everyone">{t.step3.interested_in_everyone}</Label></div>
                            </RadioGroup>
                        </div>
                    </CardContent>
                 );
            case 5:
                return (
                    <CardContent className="space-y-4" id="step-5-interests">
                       <h3 className="font-semibold text-center">{t.step4.interests_title}</h3>
                       <p className="text-center text-sm text-muted-foreground">{t.step4.interests_desc}</p>
                       <div className="flex flex-wrap gap-2 justify-center">
                            {ALL_INTERESTS.map(interest => (
                                <Badge 
                                    key={interest}
                                    variant={formData.interests.includes(interest) ? "default" : "secondary"}
                                    onClick={() => handleInterestToggle(interest)}
                                    className="cursor-pointer text-base py-1 px-3"
                                >
                                    {interest}
                                </Badge>
                            ))}
                       </div>
                    </CardContent>
                );
            default:
                return (
                     <CardContent className="text-center space-y-4">
                        <Sparkles className="w-16 h-16 text-primary mx-auto" />
                        <h3 className="font-semibold text-2xl">{t.complete.title}</h3>
                        <p className="text-muted-foreground">{t.complete.desc}</p>
                        <Button asChild>
                           <a href="../dating/browse">Começar a ver perfis</a>
                        </Button>
                    </CardContent>
                );
        }
    };


    return (
        <div className="p-4 max-w-lg mx-auto">
             <Joyride
                continuous
                run={runTour}
                steps={tourSteps}
                scrollToFirstStep
                showProgress
                showSkipButton
                callback={handleJoyrideCallback}
                styles={{
                    options: {
                    arrowColor: '#fff',
                    backgroundColor: '#fff',
                    primaryColor: '#0044ff',
                    textColor: '#333',
                    },
                }}
                />
             <Card>
                <CardHeader className="items-center">
                    <CardTitle className="font-headline text-2xl text-primary">{t.title}</CardTitle>
                    <CardDescription>{t.description}</CardDescription>
                </CardHeader>
                
                {renderStep()}

                {step <= TOTAL_STEPS && (
                    <CardFooter className="flex justify-between">
                        <Button variant="outline" onClick={prevStep} disabled={step === 1}>
                            <ArrowLeft className="mr-2 h-4 w-4" />
                            {t.back}
                        </Button>
                        
                        {step < TOTAL_STEPS ? (
                            <Button onClick={nextStep}>
                                {t.next}
                                <ArrowRight className="ml-2 h-4 w-4" />
                            </Button>
                        ) : (
                            <Button onClick={handleSubmit} disabled={isPending}>
                                 {isPending ? <LoaderCircle className="mr-2 h-4 w-4 animate-spin" /> : <Sparkles className="mr-2 h-4 w-4" />}
                                {t.finish}
                            </Button>
                        )}
                    </CardFooter>
                )}
            </Card>
        </div>
    );
}
