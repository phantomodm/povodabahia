

'use client';

import Link from "next/link";
import { MainLayout } from "@/components/MainLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Star, Briefcase } from "lucide-react";
import { AppHeader } from "@/components/AppHeader";
import { Locale } from "@/i18n-config";
import { getDictionary } from "@/lib/get-dictionary";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { getServiceProviders } from "@/app/actions/services";
import { ServiceSearch } from "@/components/ServiceSearch";
import { sanitizeAndLinkify } from "@/lib/sanitize";
import { useEffect, useState, useMemo } from "react";
import { useSearchParams } from "next/navigation";
import { useServices } from "@/hooks/use-services";
import { Skeleton } from "@/components/ui/skeleton";

export default function ServicesSearchPage({ 
    params: { lang },
}: { 
    params: { lang: Locale },
}) {
  const [dictionary, setDictionary] = useState<any>(null);
  const searchParams = useSearchParams();
  const { providers, loading } = useServices();

  useEffect(() => {
      const fetchDict = async () => {
          const d = await getDictionary(lang);
          setDictionary(d);
      };
      fetchDict();
  }, [lang]);

  const rawQuery = searchParams.get('query') || '';
  const query = sanitizeAndLinkify(rawQuery); // Sanitize the search query

  const filteredProviders = useMemo(() => {
      if (!query) return providers;
      return providers.filter((provider: any) => 
          provider.name.toLowerCase().includes(rawQuery.toLowerCase()) ||
          provider.mainService.toLowerCase().includes(rawQuery.toLowerCase())
      );
  }, [providers, query, rawQuery]);

  if (loading || !dictionary) {
    return (
        <MainLayout lang={lang} dictionary={dictionary || {nav: {}}}>
            <AppHeader lang={lang} dictionary={dictionary || {nav: {}}} showBackButton/>
             <div className="p-4 space-y-6 max-w-4xl mx-auto">
                <Skeleton className="h-12 w-full" />
                <Skeleton className="h-10 w-1/3" />
                <div className="space-y-4">
                    <Skeleton className="h-24 w-full" />
                    <Skeleton className="h-24 w-full" />
                    <Skeleton className="h-24 w-full" />
                </div>
            </div>
        </MainLayout>
    )
  }

  const t = dictionary.services;
  
  return (
    <MainLayout lang={lang} dictionary={dictionary}>
      <AppHeader lang={lang} dictionary={dictionary} showBackButton/>
      <div className="p-4 space-y-6 max-w-4xl mx-auto">
        <div>
          <h1 className="text-3xl font-headline text-primary flex items-center gap-2">
            <Briefcase className="w-8 h-8" />
            <span dangerouslySetInnerHTML={{ __html: query ? `Resultados para "${query}"` : "Encontre um Profissional" }}></span>
          </h1>
          <p className="text-muted-foreground">{t.description}</p>
        </div>

        <ServiceSearch lang={lang} searchPlaceholder={t.searchPlaceholder} />
        
        <div className="space-y-4">
          {filteredProviders.map((provider: any) => (
            <Link key={provider.id} href={`/${lang}/services/${provider.id}`} className="block group">
              <Card className="hover:shadow-lg transition-shadow duration-200">
                <CardContent className="p-4 flex items-center gap-4">
                  <Avatar className="h-20 w-20 rounded-lg">
                    <AvatarImage src={provider.avatar || provider.photos?.[0]} alt={provider.name} aria-hidden="true"/>
                    <AvatarFallback className="rounded-lg">{provider.name?.charAt(0) || 'P'}</AvatarFallback>
                  </Avatar>
                  <div className="flex-grow">
                    <p className="font-bold text-lg">{provider.name}</p>
                    <Badge variant="secondary">{provider.mainService}</Badge>
                    <div className="flex items-center gap-1 text-sm text-muted-foreground mt-1">
                      <Star className="h-4 w-4 text-yellow-500" />
                      <span className="font-bold">{provider.averageRating?.toFixed(1) || 'N/A'}</span>
                      <span>({provider.reviewCount || 0} {t.reviews})</span>
                    </div>
                  </div>
                  <div className="flex flex-col items-end gap-2">
                    {provider.price && <p className="font-bold text-lg">{provider.price}</p>}
                    <Button size="sm">Solicitar Orçamento</Button>
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}

          {!loading && filteredProviders.length === 0 && (
            <div className="text-center py-16 text-muted-foreground">
              <p className="font-bold text-xl">Nenhum profissional encontrado</p>
              <p>Tente refinar sua busca ou volte mais tarde.</p>
            </div>
          )}
        </div>
      </div>
    </MainLayout>
  );
}
