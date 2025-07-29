
'use client';

import { AppHeader } from "@/components/AppHeader";
import { MainLayout } from "@/components/MainLayout";
import type { getDictionary } from "@/lib/get-dictionary";
import { Locale } from "@/i18n-config";
import { useAuth } from "@/hooks/use-auth";
import { useEffect, useState } from "react";
import { getUserProfile } from "@/app/actions/users";
import { getUsersWhoLikedMe } from "@/app/actions/dating";
import AccessDenied from "@/components/AccessDenied";
import { Card } from "@/components/ui/card";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import Image from "next/image";
import { Skeleton } from "@/components/ui/skeleton";
import { Heart } from "lucide-react";

function LikesPageClient({ dictionary, lang }: { dictionary: Awaited<ReturnType<typeof getDictionary>>, lang: Locale }) {
    const { user, loading: authLoading } = useAuth();
    const [userProfile, setUserProfile] = useState<any>(null);
    const [loadingProfile, setLoadingProfile] = useState(true);
    const [likes, setLikes] = useState<any[]>([]);
    const [loadingLikes, setLoadingLikes] = useState(true);

    useEffect(() => {
        const fetchProfileAndLikes = async () => {
            if (user) {
                setLoadingProfile(true);
                setLoadingLikes(true);
                const profile = await getUserProfile(user.uid);
                setUserProfile(profile);
                setLoadingProfile(false);

                if (profile?.subscriptionTier === 'premium') {
                    const likesResult = await getUsersWhoLikedMe();
                    if (likesResult.data) {
                        setLikes(likesResult.data);
                    }
                }
                setLoadingLikes(false);
            } else {
                 setLoadingProfile(false);
                 setLoadingLikes(false);
            }
        };
        fetchProfileAndLikes();
    }, [user]);

    const isLoading = authLoading || loadingProfile;

    if (isLoading) {
        return (
            <MainLayout lang={lang} dictionary={dictionary}>
                <AppHeader lang={lang} dictionary={dictionary} showBackButton />
                 <div className="p-4">
                    <Skeleton className="h-8 w-1/2 mb-4" />
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        {[...Array(4)].map((_, i) => <Skeleton key={i} className="aspect-[9/16] w-full" />)}
                    </div>
                </div>
            </MainLayout>
        );
    }

    const isPremium = userProfile?.subscriptionTier === 'premium';

    if (!isPremium) {
        return <AccessDenied dictionary={dictionary.errors} />;
    }
    
    const t = dictionary.dating_likes;

    return (
        <MainLayout lang={lang} dictionary={dictionary}>
            <AppHeader lang={lang} dictionary={dictionary} showBackButton />
             <div className="p-4">
                <div className="text-center mb-6">
                    <Heart className="w-12 h-12 text-primary mx-auto" />
                    <h1 className="text-3xl font-headline text-primary mt-2">{t.title}</h1>
                    <p className="text-muted-foreground">{t.description}</p>
                </div>

                {loadingLikes ? (
                     <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        {[...Array(4)].map((_, i) => <Skeleton key={i} className="aspect-[9/16] w-full" />)}
                    </div>
                ) : likes.length > 0 ? (
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        {likes.map(like => (
                            <Card key={like.id} className="overflow-hidden relative group">
                                <Image 
                                    src={like.photos?.[0] || 'https://placehold.co/400x600'}
                                    alt={like.name}
                                    width={400}
                                    height={600}
                                    className="w-full h-full object-cover"
                                />
                                <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent" />
                                <div className="absolute bottom-0 left-0 p-3 text-white">
                                    <p className="font-bold text-lg">{like.name}</p>
                                    <p className="text-sm">{like.age} anos</p>
                                </div>
                            </Card>
                        ))}
                    </div>
                ) : (
                    <div className="text-center py-16 text-muted-foreground">
                        <p>{t.noLikesYet}</p>
                    </div>
                )}
             </div>
        </MainLayout>
    );
}

// Server Component Wrapper to fetch dictionary
export default function LikesPage({ params: { lang } }: { params: { lang: Locale }}) {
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
                <main className="flex-1 p-4">
                     <Skeleton className="h-8 w-1/2 mb-4" />
                     <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        {[...Array(4)].map((_, i) => <Skeleton key={i} className="aspect-[9/16] w-full" />)}
                    </div>
                </main>
            </div>
        )
    }

    return <LikesPageClient dictionary={dictionary} lang={lang} />;
}
