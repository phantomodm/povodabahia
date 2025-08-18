

'use client';

import Image from "next/image";
import { MainLayout } from "@/components/MainLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Star, Award, Phone, MessageSquare, MapPin, GalleryHorizontal, StarHalf, StarOff, FileText } from "lucide-react";
import { AppHeader } from "@/components/AppHeader";
import { Locale } from "@/i18n-config";
import { getDictionary } from "@/lib/get-dictionary";
import { Badge } from "@/components/ui/badge";
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from "@/components/ui/carousel";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import Link from "next/link";
import { getProviderData } from "@/app/actions/services";
import { sanitizeAndLinkify } from "@/lib/sanitize";
import { useServices } from "@/hooks/use-services";
import { useState, useEffect } from "react";
import { Skeleton } from "@/components/ui/skeleton";


export default function ProviderPage({ params: { lang, providerId } }: { params: { lang: Locale, providerId: string }}) {
  const [dictionary, setDictionary] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [provider, setProvider] = useState<any>(null);
  
  const { providers: cachedProviders, loading: providersLoading } = useServices();

  useEffect(() => {
    const fetchDict = async () => {
        const d = await getDictionary(lang);
        setDictionary(d);
    };
    fetchDict();
  }, [lang]);


  useEffect(() => {
    const fetchProvider = async () => {
      setLoading(true);
      const sanitizedProviderId = sanitizeAndLinkify(providerId);

      // Try to find the provider in the cache first
      const cachedProvider = cachedProviders.find(p => p.id === sanitizedProviderId);
      
      if (cachedProvider) {
        setProvider(cachedProvider);
      } else {
        // If not in cache (e.g., direct navigation), fetch from DB
        console.log("Provider not in cache, fetching from DB...");
        const dbProvider = await getProviderData(sanitizedProviderId);
        setProvider(dbProvider);
      }
      setLoading(false);
    };

    if (!providersLoading) {
      fetchProvider();
    }
  }, [providerId, cachedProviders, providersLoading]);


  if (loading || providersLoading || !dictionary) {
    return (
        <MainLayout lang={lang} dictionary={dictionary || { nav: {} }}>
            <AppHeader lang={lang} dictionary={dictionary || { nav: {} }} showBackButton />
             <div className="space-y-4 p-4">
                <Skeleton className="h-48 w-full" />
                <Skeleton className="h-24 w-full" />
                <div className="grid grid-cols-2 gap-2">
                    <Skeleton className="h-12 w-full" />
                    <Skeleton className="h-12 w-full" />
                </div>
                <Skeleton className="h-64 w-full" />
            </div>
        </MainLayout>
    )
  }

  if (!provider) {
    return (
        <MainLayout lang={lang} dictionary={dictionary}>
            <AppHeader lang={lang} dictionary={dictionary} showBackButton />
            <div className="p-4 text-center">
                <p>Profissional não encontrado.</p>
            </div>
        </MainLayout>
    )
  }

  const t = dictionary.services;

  return (
    <MainLayout lang={lang} dictionary={dictionary}>
      <AppHeader lang={lang} dictionary={dictionary} showBackButton />
      <div>
        <div className="relative">
            <Image
                src={provider.photos?.[0] || 'https://placehold.co/1200x400'}
                alt={provider.name}
                width={1200}
                height={400}
                className="w-full h-48 object-cover"
                data-ai-hint={provider.hint}
                aria-hidden="true"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-background to-transparent" />
        </div>

        <div className="p-4 -mt-12 space-y-4">
            <Card className="p-4">
                <Badge variant="secondary">{provider.mainService}</Badge>
                <h1 className="text-3xl font-headline text-primary mt-2">{provider.name}</h1>
                <div className="flex items-center text-muted-foreground text-sm gap-4 mt-1">
                    <div className="flex items-center gap-1">
                        <Star className="h-4 w-4 text-yellow-500" />
                        <span className="font-bold">{provider.averageRating?.toFixed(1) || 0}</span>
                        <span>({provider.reviewCount || 0} {t.reviews})</span>
                    </div>
                    {provider.verified && (
                        <div className="flex items-center gap-1 text-blue-500">
                            <Award className="h-4 w-4" />
                            <span className="font-bold">{t.verified}</span>
                        </div>
                    )}
                </div>
            </Card>

            <div className="grid grid-cols-2 gap-2">
                 <Button variant="outline" className="h-12"><Phone className="mr-2"/> {t.call}</Button>
                 <Link href={`/${lang}/services/chat/${provider.userId}`} className="w-full">
                  <Button className="h-12 bg-accent hover:bg-accent/90 w-full"><MessageSquare className="mr-2"/> {t.chat}</Button>
                </Link>
            </div>
            
             <Link href={`/${lang}/services/quote/${provider.id}`} className="w-full">
                <Button className="h-12 w-full" size="lg">
                    <FileText className="mr-2 h-5 w-5" />
                    Solicitar Orçamento
                </Button>
            </Link>
        </div>

        <div className="p-4 pt-0 space-y-6">
            <div>
                <h2 className="text-xl font-headline mb-2">{t.descriptionTitle}</h2>
                <p className="text-muted-foreground">{provider.bio || 'Este profissional ainda não adicionou uma descrição.'}</p>
            </div>
            
             {provider.photos && provider.photos.length > 1 && (
                 <div>
                    <h2 className="text-xl font-headline mb-4">{t.galleryTitle}</h2>
                    <Carousel className="w-full" aria-label="Galeria de fotos do trabalho do profissional">
                        <CarouselContent>
                            {provider.photos.slice(1).map((photoUrl: string, index: number) => (
                            <CarouselItem key={index} className="basis-1/2">
                                <Image
                                    src={photoUrl}
                                    alt="Foto da galeria do profissional"
                                    width={300}
                                    height={200}
                                    className="w-full aspect-video object-cover rounded-lg"
                                />
                            </CarouselItem>
                            ))}
                        </CarouselContent>
                        <CarouselPrevious className="absolute left-2" aria-label="Foto anterior" />
                        <CarouselNext className="absolute right-2" aria-label="Próxima foto" />
                    </Carousel>
                </div>
             )}

            {provider.services && provider.services.length > 0 && (
                 <div>
                    <h2 className="text-xl font-headline mb-4">{t.servicesListTitle}</h2>
                    <div className="space-y-3">
                        {provider.services.map((serviceName: string) => (
                            <Card key={serviceName}>
                                <CardContent className="p-4">
                                    <p className="font-bold">{serviceName}</p>
                                    <p className="text-sm text-primary font-semibold">Sob consulta</p>
                                </CardContent>
                            </Card>
                        ))}
                    </div>
                </div>
            )}
        </div>
      </div>
    </MainLayout>
  );
}
