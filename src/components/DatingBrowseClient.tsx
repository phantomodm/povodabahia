
'use client';

import { MainLayout } from "@/components/MainLayout";
import type { getDictionary } from "@/lib/get-dictionary";
import { Locale } from "@/i18n-config";
import { useEffect, useState, useTransition } from "react";
import { getPotentialMatches, likeUser, dislikeUser, rewindLastDislike } from "@/app/actions/dating";
import { useAuth } from "@/hooks/use-auth";
import { DatingCard } from "@/components/DatingCard";
import { Skeleton } from "@/components/ui/skeleton";
import { HeartCrack, Sparkles, SlidersHorizontal, LoaderCircle } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
  SheetFooter,
  SheetClose,
} from "@/components/ui/sheet"
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { getUserProfile } from "@/app/actions/users";
import { Badge } from "./ui/badge";


const ALL_INTERESTS = [
    "Praia", "Música ao Vivo", "Culinária", "Arte e Cultura", "Dança", "Esportes",
    "Trilhas", "Fotografia", "Cinema", "Viajar", "Leitura", "Tecnologia"
];


export function DatingBrowseClient({ dictionary, lang }: { dictionary: Awaited<ReturnType<typeof getDictionary>>, lang: Locale }) {
    const { user, loading: authLoading } = useAuth();
    const [profiles, setProfiles] = useState<any[]>([]);
    const [loadingProfiles, setLoadingProfiles] = useState(true);
    const [currentIndex, setCurrentIndex] = useState(0);
    const [isPending, startTransition] = useTransition();
    const [userProfile, setUserProfile] = useState<any>(null);
    const { toast } = useToast();
    
    // Filter State
    const [filters, setFilters] = useState({
        ageRange: [18, 75],
        interests: [] as string[]
    });

    const fetchInitialData = async () => {
        if (user) {
            setLoadingProfiles(true);
            const [profileData, matchesData] = await Promise.all([
                getUserProfile(user.uid),
                getPotentialMatches({
                    minAge: filters.ageRange[0],
                    maxAge: filters.ageRange[1],
                    interests: filters.interests,
                })
            ]);
            
            setUserProfile(profileData);

            if (matchesData.data) {
                setProfiles(matchesData.data);
                setCurrentIndex(0);
            } else {
                console.error(matchesData.error);
                toast({ variant: "destructive", title: "Erro ao buscar perfis", description: matchesData.error });
            }
            setLoadingProfiles(false);
        }
    };
    
     const fetchProfiles = async (currentFilters = filters) => {
        if (user) {
            setLoadingProfiles(true);
            const { data, error } = await getPotentialMatches({
                minAge: currentFilters.ageRange[0],
                maxAge: currentFilters.ageRange[1],
                interests: currentFilters.interests,
            });
            if (data) {
                setProfiles(data);
                setCurrentIndex(0);
            } else {
                console.error(error);
                toast({ variant: "destructive", title: "Erro ao buscar perfis", description: error });
            }
            setLoadingProfiles(false);
        }
    };


    useEffect(() => {
        if(user) {
          fetchInitialData();
        }
    }, [user]);

    const handleAction = (userId: string, action: 'like' | 'dislike') => {
        startTransition(async () => {
            if (action === 'like') {
                const result = await likeUser(userId);
                if (result.isMatch) {
                    toast({
                        title: "It's a Match!",
                        description: `Você e ${result.matchName} se curtiram!`,
                        className: "bg-primary text-primary-foreground",
                    })
                }
            } else {
                await dislikeUser(userId);
            }
            setCurrentIndex(prev => prev + 1);
        });
    };
    
    const handleRewind = () => {
        startTransition(async () => {
            const result = await rewindLastDislike();
            if (result.error) {
                toast({ variant: "destructive", title: "Erro ao retroceder", description: result.error });
            } else if (result.restoredUser) {
                // Add the rewound profile back to the start of the list
                setProfiles(prev => [result.restoredUser, ...prev.slice(currentIndex)]);
                setCurrentIndex(0); // Show the rewound profile immediately
                toast({ title: "Ação desfeita!", description: "O último perfil foi restaurado." });
            }
        });
    }
    
    const handleFilterChange = () => {
        startTransition(() => {
            fetchProfiles(filters);
        });
    }

    const handleInterestToggle = (interest: string) => {
        setFilters(f => {
            const newInterests = f.interests.includes(interest)
                ? f.interests.filter(i => i !== interest)
                : [...f.interests, interest];
            return { ...f, interests: newInterests };
        })
    }

    const isLoading = authLoading || loadingProfiles;
    const currentProfile = !isLoading && profiles.length > currentIndex ? profiles[currentIndex] : null;
    const isPremium = userProfile?.subscriptionTier === 'premium';

    return (
       <>
            <div className="flex flex-col h-[calc(100vh-140px)]">
                <div className="p-4 flex justify-end">
                     <Sheet>
                        <SheetTrigger asChild>
                            <Button variant="outline">
                                <SlidersHorizontal className="mr-2 h-4 w-4" />
                                Filtros
                            </Button>
                        </SheetTrigger>
                        <SheetContent>
                            <SheetHeader>
                            <SheetTitle>Refinar Busca</SheetTitle>
                            </SheetHeader>
                            <div className="grid gap-6 py-4">
                                <div className="grid gap-2">
                                    <Label>Faixa Etária: {filters.ageRange[0]} - {filters.ageRange[1]} anos</Label>
                                    <Slider 
                                        defaultValue={[18, 75]} 
                                        min={18} max={75} step={1} 
                                        value={filters.ageRange}
                                        onValueChange={(value) => setFilters(f => ({ ...f, ageRange: value }))}
                                    />
                                </div>
                                <div className="grid gap-2">
                                    <Label>Interesses</Label>
                                     <div className="flex flex-wrap gap-2">
                                        {ALL_INTERESTS.map(interest => (
                                            <Badge 
                                                key={interest}
                                                variant={filters.interests.includes(interest) ? 'default' : 'secondary'}
                                                onClick={() => handleInterestToggle(interest)}
                                                className="cursor-pointer"
                                            >
                                                {interest}
                                            </Badge>
                                        ))}
                                    </div>
                                </div>
                            </div>
                            <SheetFooter>
                            <SheetClose asChild>
                                <Button onClick={handleFilterChange} disabled={isPending}>
                                    {isPending ? <LoaderCircle className="animate-spin" /> : "Aplicar Filtros"}
                                </Button>
                            </SheetClose>
                            </SheetFooter>
                        </SheetContent>
                    </Sheet>
                </div>
                <div className="p-4 flex-grow flex flex-col items-center justify-center">
                    {isLoading && (
                        <div className="w-full max-w-sm h-[70vh]">
                            <Skeleton className="w-full h-full rounded-2xl"/>
                        </div>
                    )}
                    {!isLoading && currentProfile && (
                        <DatingCard
                            key={currentProfile.id}
                            user={currentProfile}
                            onLike={(userId) => handleAction(userId, 'like')}
                            onDislike={(userId) => handleAction(userId, 'dislike')}
                            onRewind={handleRewind}
                            isRewindable={isPremium}
                            isPending={isPending}
                        />
                    )}
                    {!isLoading && !currentProfile && (
                        <div className="text-center text-muted-foreground space-y-4">
                            <HeartCrack className="w-24 h-24 mx-auto"/>
                            <h2 className="text-2xl font-bold">Fim da Fila</h2>
                            <p>Você viu todos os perfis disponíveis. Tente ajustar seus filtros ou volte mais tarde!</p>
                            <Button asChild>
                                <Link href={`/${lang}/`}>Voltar para o Início</Link>
                            </Button>
                        </div>
                    )}
                </div>
            </div>
       </>
    )
}
