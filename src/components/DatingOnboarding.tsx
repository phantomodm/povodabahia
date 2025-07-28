
"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "./ui/card";
import { Button } from "./ui/button";
import { ArrowRight, ArrowLeft } from "lucide-react";
import type { getDictionary } from "@/lib/get-dictionary";
import { Progress } from "./ui/progress";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { RadioGroup, RadioGroupItem } from "./ui/radio-group";

type DatingOnboardingProps = {
    dictionary: Awaited<ReturnType<typeof getDictionary>>;
}

export function DatingOnboarding({ dictionary }: DatingOnboardingProps) {
    const [step, setStep] = useState(1);
    const t = dictionary.dating;
    const totalSteps = 6;
    
    // In a real app, this would be pre-filled from the main user profile
    const [profile, setProfile] = useState({
        name: "Maria",
        age: 28,
        gender: "female",
        preferredAgeRange: [25, 35],
        preferredGender: "male",
    });

    const goNext = () => setStep(prev => Math.min(prev + 1, totalSteps));
    const goBack = () => setStep(prev => Math.max(prev - 1, 1));

    const renderStep = () => {
        switch (step) {
            case 1:
                return (
                    <Card>
                        <CardHeader>
                            <CardTitle className="font-headline text-2xl">{t.onboarding.step1.title}, {profile.name}!</CardTitle>
                            <CardDescription>{t.onboarding.step1.description}</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div>
                                <Label htmlFor="name">{t.onboarding.step1.nameLabel}</Label>
                                <Input id="name" value={profile.name} readOnly />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <Label htmlFor="age">{t.onboarding.step1.ageLabel}</Label>
                                    <Input id="age" value={profile.age} readOnly />
                                </div>
                                <div>
                                    <Label htmlFor="gender">{t.onboarding.step1.genderLabel}</Label>
                                    <Input id="gender" value={profile.gender === 'female' ? t.onboarding.step1.female : t.onboarding.step1.male} readOnly />
                                </div>
                            </div>
                            <div>
                               <Label>{t.onboarding.step1.matchGenderLabel}</Label>
                                <RadioGroup defaultValue={profile.preferredGender} className="mt-2">
                                    <div className="flex items-center space-x-2">
                                        <RadioGroupItem value="male" id="male" />
                                        <Label htmlFor="male">{t.onboarding.step1.male}</Label>
                                    </div>
                                    <div className="flex items-center space-x-2">
                                        <RadioGroupItem value="female" id="female" />
                                        <Label htmlFor="female">{t.onboarding.step1.female}</Label>
                                    </div>
                                     <div className="flex items-center space-x-2">
                                        <RadioGroupItem value="everyone" id="everyone" />
                                        <Label htmlFor="everyone">{t.onboarding.step1.everyone}</Label>
                                    </div>
                                </RadioGroup>
                            </div>
                        </CardContent>
                    </Card>
                );
            // Future steps will be added here
            default:
                return <Card><CardContent><p>Passo {step} em construção.</p></CardContent></Card>;
        }
    }


    return (
        <div className="p-4 max-w-2xl mx-auto space-y-6">
            <div className="space-y-2">
                <p className="text-sm font-medium text-muted-foreground">{t.onboarding.step} {step} de {totalSteps}</p>
                <Progress value={(step / totalSteps) * 100} />
            </div>
            
            {renderStep()}

            <div className="flex justify-between">
                <Button variant="outline" onClick={goBack} disabled={step === 1}>
                    <ArrowLeft className="mr-2 h-4 w-4" />
                    {t.onboarding.back}
                </Button>
                 <Button onClick={goNext} disabled={step === totalSteps} className="bg-accent hover:bg-accent/90">
                    {t.onboarding.next}
                    <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
            </div>
        </div>
    );
}
