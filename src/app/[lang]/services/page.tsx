
import Image from "next/image";
import Link from "next/link";
import { MainLayout } from "@/components/MainLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Search, Star, ChevronDown, Award, Briefcase, User, Building, UserCog } from "lucide-react";
import { AppHeader } from "@/components/AppHeader";
import { Locale } from "@/i18n-config";
import { getDictionary } from "@/lib/get-dictionary";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { getServiceProviders } from "@/app/actions/services";

export default async function ServicesPage({ params: { lang } }: { params: { lang: Locale }}) {
  const dictionary = await getDictionary(lang);
  const t = dictionary.services;

  const { providers, workers } = await getServiceProviders();
  const allProviders = [...providers, ...workers];

  return (
    <MainLayout lang={lang} dictionary={dictionary}>
      <AppHeader lang={lang} dictionary={dictionary} />
      <div className="p-4 space-y-6">
        <div>
          <h1 className="text-3xl font-headline text-primary flex items-center gap-2">
            <Briefcase className="w-8 h-8" />
            {t.title}
          </h1>
          <p className="text-muted-foreground">{t.description}</p>
        </div>

        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
          <Input placeholder={t.searchPlaceholder} className="pl-10 h-12 text-base" aria-label="Buscar por serviços ou profissionais" />
        </div>

        {/* Filters */}
        <div className="flex gap-2 overflow-x-auto pb-2">
          <Button variant="outline" className="flex-shrink-0">
              {t.filters.category} <ChevronDown className="ml-2 h-4 w-4" />
          </Button>
          <Button variant="outline" className="flex-shrink-0">
              {t.filters.rating}
          </Button>
          <Button variant="outline" className="flex-shrink-0">
              {t.filters.verified}
          </Button>
        </div>
        
        {/* Unified Provider List */}
        <div className="space-y-4">
          {allProviders.map((provider) => (
            <Link key={provider.id} href={`/${lang}/services/${provider.id}`} className="block group">
              <Card className="hover:shadow-lg transition-shadow duration-200">
                <CardContent className="p-4 flex items-center gap-4">
                  <Avatar className="h-20 w-20 rounded-lg">
                    <AvatarImage src={provider.avatar || provider.photos?.[0]} alt={provider.name}/>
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
                    <Button size="sm">{t.hire}</Button>
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      </div>
    </MainLayout>
  );
}
