
'use client';

import { AppHeader } from "@/components/AppHeader";
import { MainLayout } from "@/components/MainLayout";
import type { getDictionary } from "@/lib/get-dictionary";
import { Locale } from "@/i18n-config";
import { useEffect, useState, useTransition } from "react";
import { getPotentialMatches, likeUser, dislikeUser } from "@/app/actions/dating";
import { useAuth } from "@/hooks/use-auth";
import { DatingCard } from "@/components/DatingCard";
import { Skeleton } from "@/components/ui/skeleton";
import { HeartCrack, Sparkles, SlidersHorizontal, LoaderCircle } from "lucide-react";
import { useToast } from "@/components/ui/use-toast";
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
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";


const ALL_INTERESTS = [
    "Praia", "Música ao Vivo", "Culinária", "Arte e Cultura", "Dança", "Esportes",
    "Trilhas", "Fotografia", "Cinema", "Viajar", "Leitura", "Tecnologia"
];


function DatingBrowseClient({ dictionary, lang }: { dictionary: Awaited<ReturnType<typeof getDictionary>>, lang: Locale }) {
    const { user, loading: authLoading } = useAuth();
    const [profiles, setProfiles] = useState<any[]>([]);
    const [loadingProfiles, setLoadingProfiles] = useState(true);
    const [currentIndex, setCurrentIndex] = useState(0);
    const [isPending, startTransition] = useTransition();
    const { toast } = useToast();
    
    // Filter State
    const [filters, setFilters] = useState({
        ageRange: [18, 75],
        interest: ""
    });

    const fetchProfiles = async (currentFilters = filters) => {
        if (user) {
            setLoadingProfiles(true);
            const { data, error } = await getPotentialMatches({
                minAge: currentFilters.ageRange[0],
                maxAge: currentFilters.ageRange[1],
                interest: currentFilters.interest || undefined,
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
        fetchProfiles();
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
    
    const handleFilterChange = () => {
        startTransition(() => {
            fetchProfiles(filters);
        });
    }

    const isLoading = authLoading || loadingProfiles;
    const currentProfile = !isLoading && profiles.length > currentIndex ? profiles[currentIndex] : null;

    return (
        <MainLayout lang={lang} dictionary={dictionary}>
            <AppHeader lang={lang} dictionary={dictionary} showBackButton />
            <div className="flex flex-col h-[calc(100vh-73px)]">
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
                                    <Label>Interesse Específico</Label>
                                     <Select value={filters.interest} onValueChange={(value) => setFilters(f => ({...f, interest: value}))}>
                                        <SelectTrigger>
                                            <SelectValue placeholder="Selecione um interesse..." />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="">Qualquer Interesse</SelectItem>
                                            {ALL_INTERESTS.map(interest => (
                                                <SelectItem key={interest} value={interest}>{interest}</SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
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
        </MainLayout>
    )
}

// Server Component Wrapper
import { getDictionary } from "@/lib/get-dictionary";

export default function DatingBrowsePage({ params: { lang } }: { params: { lang: Locale }}) {
    const [dictionary, setDictionary] = useState<any>(null);

    useEffect(() => {
        const fetchDict = async () => {
            const d = await getDictionary(lang);
            setDictionary(d);
        }
        fetchDict();
    }, [lang]);

    if (!dictionary) {
        return (
             <div className="flex flex-col min-h-screen">
                <header className="p-4 border-b">
                    <Skeleton className="h-10 w-full" />
                </header>
                <main className="flex-1 p-4 flex items-center justify-center">
                   <div className="w-full max-w-sm h-[70vh]">
                        <Skeleton className="w-full h-full rounded-2xl"/>
                    </div>
                </main>
            </div>
        )
    }
    
    return <DatingBrowseClient dictionary={dictionary} lang={lang} />;
}
