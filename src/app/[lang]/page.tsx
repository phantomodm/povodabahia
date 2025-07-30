
'use client';

import { useState, useEffect } from 'react';
import { useGeolocation } from '@/hooks/use-geolocation';
import getHaversineDistance from '@/lib/haversine-distance';
import { Skeleton } from '@/components/ui/skeleton';
import { MainLayout } from '@/components/MainLayout';
import { AppHeader } from '@/components/AppHeader';
import { getDictionary } from '@/lib/get-dictionary';
import { Locale } from '@/i18n-config';
import { LocalHome } from '@/components/home/LocalHome';
import { TouristHome } from '@/components/home/TouristHome';

// Salvador's coordinates (e.g., Farol da Barra)
const SALVADOR_COORDS = {
  latitude: -13.0107,
  longitude: -38.5333,
};

const MAX_DISTANCE_KM_FOR_LOCAL = 25; // This could come from remote config

export default function HomePage({ params: { lang } }: { params: { lang: Locale }}) {
  const { location, error: geoError } = useGeolocation();
  const [isLocal, setIsLocal] = useState<boolean | null>(null);
  const [dictionary, setDictionary] = useState<any>(null);

  useEffect(() => {
    const fetchDict = async () => {
        const d = await getDictionary(lang);
        setDictionary(d);
    }
    fetchDict();
  }, [lang]);

  useEffect(() => {
    if (location) {
      const distance = getHaversineDistance(
        SALVADOR_COORDS,
        location
      );
      setIsLocal(distance <= MAX_DISTANCE_KM_FOR_LOCAL);
    } else if (geoError) {
      // If location is blocked or unavailable, default to local view
      setIsLocal(true);
    }
  }, [location, geoError]);
  
  if (isLocal === null || !dictionary) {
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

  return isLocal 
    ? <LocalHome lang={lang} dictionary={dictionary} /> 
    : <TouristHome lang={lang} dictionary={dictionary} />;
}
