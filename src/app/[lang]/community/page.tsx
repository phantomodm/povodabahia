import Image from "next/image";
import { MainLayout } from "@/components/MainLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Calendar, MapPin, ArrowRight } from "lucide-react";
import { AppHeader } from "@/components/AppHeader";
import { Locale } from "@/i18n-config";
import { getDictionary } from "@/lib/get-dictionary";
import { getPromotions } from "@/app/actions/promotions";
import { SponsoredContent } from "@/components/SponsoredContent";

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

export default async function CommunityPage({ params: { lang } }: { params: { lang: Locale }}) {
  const dictionary = await getDictionary(lang);
  const promotions = await getPromotions();
  const firstPromotion = promotions.length > 0 ? promotions[0] : null;

  return (
    <MainLayout lang={lang} dictionary={dictionary}>
      <AppHeader lang={lang} dictionary={dictionary} />
      <div className="p-4 space-y-8">
        <section>
          <h2 className="text-3xl font-headline mb-4 text-primary">Próximos Eventos</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {events.map((event) => (
              <Card key={event.title} className="overflow-hidden group hover:shadow-xl transition-shadow duration-300 flex flex-col">
                <CardHeader className="p-0">
                  <Image
                    src={event.image}
                    alt={event.title}
                    width={600}
                    height={300}
                    className="w-full h-48 object-cover transition-transform duration-300 group-hover:scale-105"
                    data-ai-hint={event.hint}
                  />
                </CardHeader>
                <CardContent className="p-4 flex-grow">
                  <CardTitle className="font-headline text-2xl mb-2">{event.title}</CardTitle>
                  <div className="flex items-center text-muted-foreground text-sm mb-1">
                    <Calendar className="mr-2 h-4 w-4" />
                    <span>{event.date}</span>
                  </div>
                  <div className="flex items-center text-muted-foreground text-sm">
                    <MapPin className="mr-2 h-4 w-4" />
                    <span>{event.location}</span>
                  </div>
                </CardContent>
                <CardFooter className="p-4 bg-secondary/30">
                  <Button className="w-full bg-accent hover:bg-accent/90 text-accent-foreground">
                    Ver Detalhes
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                </CardFooter>
              </Card>
            ))}
             {firstPromotion && <SponsoredContent lang={lang} promotion={firstPromotion} />}
          </div>
        </section>
      </div>
    </MainLayout>
  );
}
