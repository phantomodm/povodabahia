
'use client';

import { useState, useEffect } from 'react';
import { useLocation } from '@/hooks/use-location';
import { Skeleton } from '@/components/ui/skeleton';
import { getDictionary } from '@/lib/get-dictionary';
import { Locale } from '@/i18n-config';
import { LocalHome } from '@/components/home/LocalHome';
import { TouristHome } from '@/components/home/TouristHome';
import { useParams } from 'next/navigation';
import { MainLayout } from '@/components/MainLayout';
import { AppHeader } from '@/components/AppHeader';

function HomePageSkeleton({ lang, dictionary }: { lang: Locale, dictionary: any }) {
    return (
        <MainLayout lang={lang} dictionary={dictionary}>
            <AppHeader lang={lang} dictionary={dictionary} />
            <div className="p-4 space-y-8">
                {/* Welcome text skeleton */}
                <div className="text-center space-y-2">
                    <Skeleton className="h-10 w-3/4 mx-auto" />
                    <Skeleton className="h-5 w-1/2 mx-auto" />
                </div>
                
                {/* Search bar skeleton */}
                <div className="flex items-center gap-2">
                    <Skeleton className="h-12 flex-grow" />
                    <Skeleton className="h-12 w-12" />
                </div>

                {/* Banner Card skeleton */}
                <Skeleton className="h-24 w-full" />

                {/* Popular Services skeleton */}
                <section>
                    <Skeleton className="h-7 w-1/3 mb-4" />
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                        {[...Array(4)].map((_, i) => (
                            <Skeleton key={i} className="h-32 w-full" />
                        ))}
                    </div>
                </section>

                {/* Forum skeleton */}
                <section>
                    <Skeleton className="h-7 w-1/3 mb-4" />
                    <div className="space-y-4">
                        <Skeleton className="h-20 w-full" />
                        <Skeleton className="h-20 w-full" />
                    </div>
                </section>

                {/* News skeleton */}
                <section>
                    <Skeleton className="h-7 w-1/3 mb-4" />
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                         <Skeleton className="h-64 w-full" />
                         <Skeleton className="h-64 w-full" />
                    </div>
                </section>
            </div>
        </MainLayout>
    );
}


export default function HomePage() {
  const params = useParams<{ lang: Locale }>();
  const lang = params?.lang || 'pt';
  const { displayMode, loading: locationLoading } = useLocation();
  const [dictionary, setDictionary] = useState<any>(null);

  useEffect(() => {
    const fetchDict = async () => {
        const d = await getDictionary(lang);
        setDictionary(d);
    }
    fetchDict();
  }, [lang]);
  
  if (locationLoading || !dictionary) {
    return <HomePageSkeleton lang={lang} dictionary={dictionary || {}} />;
  }

  return displayMode === 'local'
    ? <LocalHome lang={lang} dictionary={dictionary} /> 
    : <TouristHome lang={lang} dictionary={dictionary} />;
}
