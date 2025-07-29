
"use client";

import { useState, useTransition } from "react";
import Image from 'next/image';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "./ui/card";
import { Button } from "./ui/button";
import { X, Heart, Undo2, LoaderCircle, Info } from "lucide-react";
import type { getDictionary } from "@/lib/get-dictionary";
import { likeUser, getPotentialMatches } from "@/app/actions/dating";
import { useToast } from "./ui/use-toast";
import { useEffect } from "react";
import { Skeleton } from "./ui/skeleton";

type DatingOnboardingProps = {
    dictionary: Awaited<ReturnType<typeof getDictionary>>;
}

type UserProfile = {
    id: string;
    name: string;
    age: number;
    bio: string;
    photos: string[];
    interests: string[];
}

export function DatingOnboarding({ dictionary }: DatingOnboardingProps) {
    const [profiles, setProfiles] = useState<UserProfile[]>([]);
    const [currentIndex, setCurrentIndex] = useState(0);
    const [isLoading, setIsLoading] = useState(true);
    const [isPending, startTransition] = useTransition();
    const { toast } = useToast();
    const t = dictionary.dating;

    useEffect(() => {
        const fetchProfiles = async () => {
            setIsLoading(true);
            const result = await getPotentialMatches();
            if (result.data) {
                // For prototype, we'll create some fake user data if none exists
                const augmentedData = result.data.map((user: any) => ({
                    id: user.id,
                    name: user.name || 'Usuário Misterioso',
                    age: user.age || Math.floor(Math.random() * 15) + 20,
                    bio: user.bio || 'Amante da cultura baiana, procurando boas conversas e um bom acarajé.',
                    photos: user.photos || ['https://placehold.co/600x800'],
                    interests: user.interests || ['Praia', 'Música ao vivo', 'Culinária']
                }))
                setProfiles(augmentedData);
            }
            setIsLoading(false);
        };
        fetchProfiles();
    }, []);

    const handleAction = (action: 'like' | 'pass') => {
        if (currentIndex >= profiles.length) return;

        if (action === 'like') {
            startTransition(async () => {
                const likedUserId = profiles[currentIndex].id;
                const result = await likeUser(likedUserId);
                if (result.success && result.isMatch) {
                    toast({
                        title: "🎉 É um Match!",
                        description: `Você e ${result.matchName} se curtiram!`,
                        className: "bg-primary text-primary-foreground"
                    });
                }
            });
        }
        
        setCurrentIndex(prev => prev + 1);
    };

    const currentProfile = !isLoading && profiles.length > 0 && currentIndex < profiles.length 
        ? profiles[currentIndex] 
        : null;

    if (isLoading) {
        return (
            <div className="p-4 max-w-sm mx-auto space-y-4">
                <Skeleton className="w-full aspect-[9/16] rounded-xl" />
                <Skeleton className="h-16 w-full" />
            </div>
        )
    }

    return (
        <div className="p-4 max-w-sm mx-auto flex flex-col items-center gap-6">
            <div className="w-full aspect-[9/16] relative">
                {currentProfile ? (
                     <Card className="w-full h-full rounded-xl overflow-hidden shadow-2xl">
                        <Image 
                            src={currentProfile.photos[0]}
                            alt={currentProfile.name}
                            width={600}
                            height={800}
                            className="w-full h-full object-cover"
                            priority
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent" />
                        <div className="absolute bottom-0 left-0 p-4 text-white">
                            <h3 className="text-3xl font-bold font-headline">{currentProfile.name}, {currentProfile.age}</h3>
                            <p className="text-base mt-1">{currentProfile.bio}</p>
                        </div>
                    </Card>
                ) : (
                    <Card className="w-full h-full rounded-xl flex flex-col items-center justify-center text-center p-4">
                        <CardHeader>
                            <Info className="w-16 h-16 text-primary mx-auto" />
                            <CardTitle>Fim da Fila</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <CardDescription>Você viu todos os perfis disponíveis. Volte mais tarde para ver novos rostos!</CardDescription>
                        </CardContent>
                    </Card>
                )}
            </div>

            <div className="flex items-center justify-center gap-4">
                 <Button 
                    variant="outline" 
                    size="icon" 
                    className="w-16 h-16 rounded-full border-2 border-yellow-500 text-yellow-500 hover:bg-yellow-500/10 hover:text-yellow-600"
                    disabled={isPending || !currentProfile}
                    >
                    <Undo2 className="w-8 h-8"/>
                </Button>
                 <Button 
                    variant="outline" 
                    size="icon" 
                    className="w-20 h-20 rounded-full border-2 border-red-500 text-red-500 hover:bg-red-500/10 hover:text-red-600"
                    onClick={() => handleAction('pass')}
                    disabled={isPending || !currentProfile}
                    >
                    <X className="w-12 h-12"/>
                </Button>
                <Button 
                    variant="outline" 
                    size="icon" 
                    className="w-20 h-20 rounded-full border-2 border-green-500 text-green-500 hover:bg-green-500/10 hover:text-green-600"
                    onClick={() => handleAction('like')}
                    disabled={isPending || !currentProfile}
                    >
                    {isPending ? <LoaderCircle className="w-12 h-12 animate-spin" /> : <Heart className="w-12 h-12"/>}
                </Button>
            </div>
        </div>
    );
}
