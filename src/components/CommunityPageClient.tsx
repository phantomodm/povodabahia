
'use client';

import { MainLayout } from "@/components/MainLayout";
import { AppHeader } from "@/components/AppHeader";
import { Locale } from "@/i18n-config";
import { getDictionary } from "@/lib/get-dictionary";
import { getPromotions } from "@/app/actions/promotions";
import { getCommunityEvents } from "@/app/actions/community";
import { SponsoredContent } from "@/components/SponsoredContent";
import { useEffect, useState, Fragment } from "react";
import { EventCard } from "@/components/EventCard";
import { Skeleton } from "@/components/ui/skeleton";

export function CommunityPageClient({ dictionary, lang }: { dictionary: Awaited<ReturnType<typeof getDictionary>>, lang: Locale }) {
  const [promotions, setPromotions] = useState<any[]>([]);
  const [events, setEvents] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
        setLoading(true);
        const [promos, eventData] = await Promise.all([
          getPromotions(),
          getCommunityEvents()
        ]);
        setPromotions(promos);
        setEvents(eventData);
        setLoading(false);
    }
    fetchData();
  }, [lang]);

  if (loading) {
    return (
       <MainLayout lang={lang} dictionary={dictionary!}>
        <AppHeader lang={lang} dictionary={dictionary!} />
        <div className="p-4 space-y-8">
            <Skeleton className="h-10 w-1/2" />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {[...Array(4)].map((_, i) => <Skeleton key={i} className="h-80 w-full" />)}
            </div>
        </div>
      </MainLayout>
    )
  }

  return (
    <MainLayout lang={lang} dictionary={dictionary}>
      <AppHeader lang={lang} dictionary={dictionary} />
      <div className="p-4 space-y-8">
        <section>
          <h2 className="text-3xl font-headline mb-4 text-primary">Próximos Eventos</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {events.map((event, index) => {
               // Logic to interleave ads
              const adIndex = Math.floor(index / 4);
              const shouldShowAd = index > 0 && index % 4 === 0 && promotions[adIndex];
              return (
                <Fragment key={event.id}>
                  {shouldShowAd && <SponsoredContent lang={lang} promotion={promotions[adIndex]} />}
                  <EventCard event={event} />
                </Fragment>
              )
            })}
          </div>
        </section>
      </div>
    </MainLayout>
  );
}
