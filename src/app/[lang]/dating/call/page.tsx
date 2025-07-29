
'use client';

import { AppHeader } from "@/components/AppHeader";
import { MainLayout } from "@/components/MainLayout";
import { getDictionary } from "@/lib/get-dictionary";
import { Locale } from "@/i18n-config";
import dynamic from 'next/dynamic';
import { Skeleton } from "@/components/ui/skeleton";
import { useAuth } from "@/hooks/use-auth";
import { useEffect, useState } from "react";
import { getUserProfile } from "@/app/actions/users";
import AccessDenied from "@/components/AccessDenied";


const VideoCall = dynamic(() => import('@/components/VideoCall').then(mod => mod.VideoCall), {
  loading: () => <Skeleton className="h-[calc(100vh-73px)] w-full" />,
});

// In a real app, you'd get match details here
const getMatchDetails = async () => ({
    name: "Ana",
    avatar: "https://i.pravatar.cc/150?u=a042581f4e29026704d"
})

function DatingCallPageClient({ dictionary, lang }: { dictionary: Awaited<ReturnType<typeof getDictionary>>, lang: Locale }) {
    const { user, loading: authLoading } = useAuth();
    const [userProfile, setUserProfile] = useState<any>(null);
    const [loadingProfile, setLoadingProfile] = useState(true);
    const [matchDetails, setMatchDetails] = useState<any>(null);

    useEffect(() => {
        const fetchProfile = async () => {
            if (user) {
                const profile = await getUserProfile(user.uid);
                setUserProfile(profile);
            }
            setLoadingProfile(false);
        };
        fetchProfile();
    }, [user]);

    useEffect(() => {
        const fetchMatchDetails = async () => {
            const details = await getMatchDetails();
            setMatchDetails(details);
        }
        fetchMatchDetails();
    }, []);

    const isLoading = authLoading || loadingProfile || !matchDetails;
    
    if (isLoading) {
        return (
            <MainLayout lang={lang} dictionary={dictionary}>
                <AppHeader lang={lang} dictionary={dictionary} showBackButton />
                <Skeleton className="h-[calc(100vh-73px)] w-full" />
            </MainLayout>
        );
    }
    
    const isPremium = userProfile?.subscriptionTier === 'premium';

    if (!isPremium) {
        return <AccessDenied dictionary={dictionary.errors} />;
    }

    return (
        <MainLayout lang={lang} dictionary={dictionary}>
            <AppHeader lang={lang} dictionary={dictionary} showBackButton />
            <VideoCall participant={matchDetails} dictionary={dictionary} />
        </MainLayout>
    );
}


export default function DatingCallPage({ params: { lang } }: { params: { lang: Locale }}) {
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
                    <Skeleton className="h-[calc(100vh-150px)] w-full" />
                </main>
            </div>
        )
    }

    return <DatingCallPageClient dictionary={dictionary} lang={lang} />;
}
