
'use client';

import type { getDictionary } from "@/lib/get-dictionary";
import { Locale } from "@/i18n-config";
import { useAuth } from "@/hooks/use-auth";
import { useEffect, useState } from "react";
import { getLikedUsers } from "@/app/actions/dating";
import { Card } from "@/components/ui/card";
import Image from "next/image";
import { Skeleton } from "@/components/ui/skeleton";
import { Send, HeartCrack } from "lucide-react";

function SentLikesPageClient({ dictionary, lang }: { dictionary: Awaited<ReturnType<typeof getDictionary>>, lang: Locale }) {
    const { user, loading: authLoading } = useAuth();
    const [sentLikes, setSentLikes] = useState<any[]>([]);
    const [loadingLikes, setLoadingLikes] = useState(true);

    useEffect(() => {
        const fetchLikes = async () => {
            if (user) {
                setLoadingLikes(true);
                const likesResult = await getLikedUsers();
                if (likesResult.data) {
                    setSentLikes(likesResult.data);
                }
                setLoadingLikes(false);
            } else {
                 setLoadingLikes(false);
            }
        };
        fetchLikes();
    }, [user]);

    const isLoading = authLoading || loadingLikes;
    
    // Using a more descriptive name for the translations object
    const t = dictionary.dating_likes;

    return (
         <div className="p-4">
            <div className="text-center mb-6">
                <Send className="w-12 h-12 text-primary mx-auto" />
                <h1 className="text-3xl font-headline text-primary mt-2">Curtidas Enviadas</h1>
                <p className="text-muted-foreground">Veja os perfis que você curtiu.</p>
            </div>

            {isLoading ? (
                 <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    {[...Array(4)].map((_, i) => <Skeleton key={i} className="aspect-[9/16] w-full" />)}
                </div>
            ) : sentLikes.length > 0 ? (
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    {sentLikes.map(like => (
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
                <div className="text-center py-16 text-muted-foreground space-y-2">
                    <HeartCrack className="w-12 h-12 mx-auto" />
                    <p className="font-semibold">Você ainda não curtiu ninguém.</p>
                    <p className="text-sm">Explore os perfis e demonstre seu interesse!</p>
                </div>
            )}
         </div>
    );
}

// Server Component Wrapper to fetch dictionary
import { getDictionary } from "@/lib/get-dictionary";

export default async function SentLikesPage({ params: { lang } }: { params: { lang: Locale }}) {
    const dictionary = await getDictionary(lang);
    return <SentLikesPageClient dictionary={dictionary} lang={lang} />;
}
