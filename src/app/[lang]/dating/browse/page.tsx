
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
import { HeartCrack, Sparkles } from "lucide-react";
import { useToast } from "@/components/ui/use-toast";
import Link from "next/link";
import { Button } from "@/components/ui/button";

function DatingBrowseClient({ dictionary, lang }: { dictionary: Awaited<ReturnType<typeof getDictionary>>, lang: Locale }) {
    const { user, loading: authLoading } = useAuth();
    const [profiles, setProfiles] = useState<any[]>([]);
    const [loadingProfiles, setLoadingProfiles] = useState(true);
    const [currentIndex, setCurrentIndex] = useState(0);
    const [isPending, startTransition] = useTransition();
    const { toast } = useToast();

    useEffect(() => {
        const fetchProfiles = async () => {
            if (user) {
                setLoadingProfiles(true);
                const { data, error } = await getPotentialMatches();
                if (data) {
                    setProfiles(data);
                } else {
                    console.error(error);
                }
                setLoadingProfiles(false);
            }
        };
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
            // Move to the next card regardless of action
            setCurrentIndex(prev => prev + 1);
        });
    };

    const isLoading = authLoading || loadingProfiles;
    const currentProfile = !isLoading && profiles.length > currentIndex ? profiles[currentIndex] : null;

    return (
        <MainLayout lang={lang} dictionary={dictionary}>
            <AppHeader lang={lang} dictionary={dictionary} showBackButton />
            <div className="p-4 h-[calc(100vh-100px)] flex flex-col items-center justify-center">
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
                        <p>Você viu todos os perfis disponíveis. Tente novamente mais tarde!</p>
                        <Button asChild>
                            <Link href={`/${lang}/`}>Voltar para o Início</Link>
                        </Button>
                    </div>
                )}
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

    