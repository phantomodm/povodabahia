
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
import { db } from '@/lib/firebase-admin';

const getProviderData = async (providerId: string) => {
    // In a real app, you would fetch this from a database based on providerId
    const providerDoc = await db.collection('services').doc(providerId).get();

    if (!providerDoc.exists) return null;

    const providerData = providerDoc.data()!;

    // In a real app, reviews would be a subcollection. For now, we use a placeholder.
    const reviewsList = [
        { author: "Maria S.", rating: 5, comment: "Serviço excelente! Resolveu meu vazamento em menos de uma hora." },
        { author: "João P.", rating: 4, comment: "Bom profissional, mas demorou um pouco para chegar." },
    ];

    return {
      id: providerDoc.id,
      name: providerData.name || "Profissional Anônimo",
      category: providerData.mainService || "Serviços Gerais",
      rating: providerData.averageRating || 0,
      reviews: providerData.reviewCount || 0,
      verified: true, // Placeholder
      image: "https://placehold.co/1200x400",
      hint: "plumbing tools",
      gallery: [ // Placeholder gallery
        { id: "1", url: "https://placehold.co/600x400", hint: "plumber fixing leak" },
        { id: "2", url: "https://placehold.co/600x400", hint: "plumber with tools" },
        { id: "3", url: "https://placehold.co/600x400", hint: "new bathroom faucet" },
      ],
      services: providerData.services?.map((s: string) => ({ id: s, name: s, price: "Sob consulta" })) || [],
      description: providerData.bio || "Este profissional ainda não adicionou uma descrição.",
      reviewsList: reviewsList,
      // We need the user ID for the chat functionality
      userId: providerData.userId 
    };
}


export default async function ProviderPage({ params: { lang, providerId } }: { params: { lang: Locale, providerId: string }}) {
  const dictionary = await getDictionary(lang);
  const t = dictionary.services;
  const provider = await getProviderData(providerId);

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

  return (
    <MainLayout lang={lang} dictionary={dictionary}>
      <AppHeader lang={lang} dictionary={dictionary} showBackButton />
      <div>
        <div className="relative">
            <Image
                src={provider.image}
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
                <Badge variant="secondary">{provider.category}</Badge>
                <h1 className="text-3xl font-headline text-primary mt-2">{provider.name}</h1>
                <div className="flex items-center text-muted-foreground text-sm gap-4 mt-1">
                    <div className="flex items-center gap-1">
                        <Star className="h-4 w-4 text-yellow-500" />
                        <span className="font-bold">{provider.rating}</span>
                        <span>({provider.reviews} {t.reviews})</span>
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
                <p className="text-muted-foreground">{provider.description}</p>
            </div>
            
             <div>
                <h2 className="text-xl font-headline mb-4">{t.galleryTitle}</h2>
                 <Carousel className="w-full" aria-label="Galeria de fotos do trabalho do profissional">
                    <CarouselContent>
                        {provider.gallery.map((image) => (
                        <CarouselItem key={image.id} className="basis-1/2">
                            <Image
                                src={image.url}
                                alt="Foto da galeria do profissional"
                                width={300}
                                height={200}
                                className="w-full aspect-video object-cover rounded-lg"
                                data-ai-hint={image.hint}
                            />
                        </CarouselItem>
                        ))}
                    </CarouselContent>
                    <CarouselPrevious className="absolute left-2" aria-label="Foto anterior" />
                    <CarouselNext className="absolute right-2" aria-label="Próxima foto" />
                </Carousel>
            </div>

            <div>
                <h2 className="text-xl font-headline mb-4">{t.servicesListTitle}</h2>
                <div className="space-y-3">
                    {provider.services.map((service: any) => (
                        <Card key={service.id}>
                            <CardContent className="p-4">
                                <p className="font-bold">{service.name}</p>
                                <p className="text-sm text-primary font-semibold">{service.price}</p>
                            </CardContent>
                        </Card>
                    ))}
                </div>
            </div>

            <div>
                 <h2 className="text-xl font-headline mb-4">{t.reviewsTitle} ({provider.reviews})</h2>
                 <div className="space-y-4">
                    {provider.reviewsList.map((review, index) => (
                        <Card key={index}>
                           <CardContent className="p-4">
                                <div className="flex items-center mb-2">
                                    <Avatar className="h-8 w-8 mr-2">
                                        <AvatarFallback>{review.author.charAt(0)}</AvatarFallback>
                                    </Avatar>
                                    <p className="font-bold text-sm">{review.author}</p>
                                    <div className="flex items-center gap-0.5 ml-auto" aria-label={`Avaliação: ${review.rating} de 5 estrelas`}>
                                        {[...Array(5)].map((_, i) => (
                                            <Star key={i} className={`h-4 w-4 ${i < review.rating ? 'text-yellow-500 fill-yellow-500' : 'text-muted-foreground'}`}/>
                                        ))}
                                    </div>
                                </div>
                                <p className="text-muted-foreground text-sm">"{review.comment}"</p>
                           </CardContent>
                        </Card>
                    ))}
                 </div>
            </div>
        </div>
      </div>
    </MainLayout>
  );
}
