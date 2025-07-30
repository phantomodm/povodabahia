
'use client';

import { MainLayout } from "@/components/MainLayout";
import { AppHeader } from "@/components/AppHeader";
import { Locale } from "@/i18n-config";
import { getDictionary } from "@/lib/get-dictionary";
import { getPromotions } from "@/app/actions/promotions";
import { SponsoredContent } from "@/components/SponsoredContent";
import { useEffect, useState } from "react";
import { EventCard } from "@/components/EventCard";
import { Skeleton } from "@/components/ui/skeleton";

const events = [
  {
    title: "Samba de Roda no Pelourinho",
    date: "25 de Julho, 2024",
    location: "Largo do Pelourinho",
    image: "https://placehold.co/600x400",
    hint: "samba music brazil"
  },
  {
    title: "Feira de Artesanato da Barra",
    date: "27 de Julho, 2024",
    location: "Farol da Barra",
    image: "https://placehold.co/600x400",
    hint: "craft fair"
  },
  {
    title: "Aula de Capoeira na Praia",
    date: "28 de Julho, 2024",
    location: "Porto da Barra",
    image: "https://placehold.co/600x400",
    hint: "capoeira beach"
  },
  {
    title: "Show de Olodum",
    date: "30 de Julho, 2024",
    location: "Praça Tereza Batista",
    image: "https://placehold.co/600x400",
    hint: "brazilian drums"
  },
];


function CommunityPageClient({ dictionary, lang }: { dictionary: Awaited<ReturnType<typeof getDictionary>>, lang: Locale }) {
  const [promotions, setPromotions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchPromos() {
        setLoading(true);
        const promos = await getPromotions();
        setPromotions(promos);
        setLoading(false);
    }
    fetchPromos();
  }, [lang]);

  const firstPromotion = promotions.length > 0 ? promotions[0] : null;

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
            {events.map((event) => (
              <EventCard key={event.title} event={event} />
            ))}
             {firstPromotion && <SponsoredContent lang={lang} promotion={firstPromotion} />}
          </div>
        </section>
      </div>
    </MainLayout>
  );
}

// This is the main Server Component
export default async function CommunityPage({ params: { lang } }: { params: { lang: Locale }}) {
    const dictionary = await getDictionary(lang);
    return <CommunityPageClient dictionary={dictionary} lang={lang} />;
}
