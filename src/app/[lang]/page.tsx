
'use client';

import { useState, useEffect } from 'react';
import { useLocation } from '@/hooks/use-location';
import { Skeleton } from '@/components/ui/skeleton';
import { getDictionary } from '@/lib/get-dictionary';
import { Locale } from '@/i18n-config';
import { LocalHome } from '@/components/home/LocalHome';
import { TouristHome } from '@/components/home/TouristHome';
import { useParams } from 'next/navigation';

export default function HomePage() {
  const params = useParams<{ lang: Locale }>();
  const { lang } = params;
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
    return (
        <div className="flex flex-col min-h-screen">
            <header className="p-4 border-b">
                <Skeleton className="h-10 w-full" />
            </header>
            <main className="flex-1 p-4 space-y-8">
                <Skeleton className="h-20 w-full" />
                <Skeleton className="h-12 w-full" />
                <Skeleton className="h-48 w-full" />
                <Skeleton className="h-64 w-full" />
            </main>
        </div>
    )
  }

  return displayMode === 'local'
    ? <LocalHome lang={lang} dictionary={dictionary} /> 
    : <TouristHome lang={lang} dictionary={dictionary} />;
}
