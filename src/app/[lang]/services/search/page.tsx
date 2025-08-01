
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

export default async function ServicesSearchPage({ 
    params: { lang },
    searchParams 
}: { 
    params: { lang: Locale },
    searchParams?: { [key: string]: string | string[] | undefined }
}) {
  const dictionary = await getDictionary(lang);
  const t = dictionary.services;
  const query = searchParams?.query as string || '';

  const { providers, workers } = await getServiceProviders();
  let allProviders = [...providers, ...workers];

  // Simple search filter
  if (query) {
      allProviders = allProviders.filter(provider => 
          provider.name.toLowerCase().includes(query.toLowerCase()) ||
          provider.mainService.toLowerCase().includes(query.toLowerCase())
      );
  }

  return (
    <MainLayout lang={lang} dictionary={dictionary}>
      <AppHeader lang={lang} dictionary={dictionary} showBackButton/>
      <div className="p-4 space-y-6 max-w-4xl mx-auto">
        <div>
          <h1 className="text-3xl font-headline text-primary flex items-center gap-2">
            <Briefcase className="w-8 h-8" />
            {query ? `Resultados para "${query}"` : "Encontre um Profissional"}
          </h1>
          <p className="text-muted-foreground">{t.description}</p>
        </div>

        <ServiceSearch lang={lang} searchPlaceholder={t.searchPlaceholder} />
        
        {/* Unified Provider List */}
        <div className="space-y-4">
          {allProviders.map((provider) => (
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
                      <span className="font-bold">{provider.rating?.toFixed(1) || 'N/A'}</span>
                      <span>({provider.reviews || 0} {t.reviews})</span>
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

          {allProviders.length === 0 && (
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
