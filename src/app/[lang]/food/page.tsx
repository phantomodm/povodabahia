
import Image from "next/image";
import Link from "next/link";
import { MainLayout } from "@/components/MainLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Search, Star, Clock, Tags, ChevronDown, Utensils } from "lucide-react";
import { AppHeader } from "@/components/AppHeader";
import { Locale } from "@/i18n-config";
import { getDictionary } from "@/lib/get-dictionary";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";

const restaurants = [
  {
    id: "1",
    name: "Acarajé da Dinha",
    cuisine: "Baiana",
    rating: 4.8,
    deliveryTime: "25-35 min",
    image: "https://placehold.co/600x400",
    hint: "acaraje food"
  },
  {
    id: "2",
    name: "Restaurante Yemanjá",
    cuisine: "Frutos do Mar",
    rating: 4.9,
    deliveryTime: "40-50 min",
    image: "https://placehold.co/600x400",
    hint: "seafood restaurant"
  },
  {
    id: "3",
    name: "Pizzaria La Tarentella",
    cuisine: "Pizza",
    rating: 4.6,
    deliveryTime: "30-40 min",
    image: "https://placehold.co/600x400",
    hint: "pizza oven"
  },
  {
    id: "4",
    name: "Sushi do Farol",
    cuisine: "Japonesa",
    rating: 4.7,
    deliveryTime: "35-45 min",
    image: "https://placehold.co/600x400",
    hint: "sushi platter"
  },
];

export default async function FoodPage({ params: { lang } }: { params: { lang: Locale }}) {
  const dictionary = await getDictionary(lang);
  const t = dictionary.food;

  return (
    <MainLayout lang={lang} dictionary={dictionary}>
      <AppHeader lang={lang} dictionary={dictionary} />
      <div className="p-4 space-y-6">
        <div>
          <h1 className="text-3xl font-headline text-primary flex items-center gap-2">
            <Utensils className="w-8 h-8" />
            {t.title}
          </h1>
          <p className="text-muted-foreground">{t.description}</p>
        </div>

        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
          <Input placeholder={t.searchPlaceholder} className="pl-10 h-12 text-base" />
        </div>

        <div className="flex gap-2 overflow-x-auto pb-2">
          <Button variant="outline" className="flex-shrink-0">
            {t.filters.sort} <ChevronDown className="ml-2 h-4 w-4" />
          </Button>
          <Button variant="outline" className="flex-shrink-0">
            {t.filters.cuisine}
          </Button>
          <Button variant="outline" className="flex-shrink-0">
            {t.filters.offers}
          </Button>
           <Button variant="outline" className="flex-shrink-0">
            {t.filters.rating}
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {restaurants.map((resto) => (
            <Link key={resto.id} href={`/${lang}/food/${resto.id}`} className="group">
              <Card className="overflow-hidden h-full flex flex-col hover:shadow-xl transition-shadow duration-300">
                <CardHeader className="p-0">
                  <Image
                    src={resto.image}
                    alt={resto.name}
                    width={600}
                    height={300}
                    className="w-full h-40 object-cover transition-transform duration-300 group-hover:scale-105"
                    data-ai-hint={resto.hint}
                  />
                </CardHeader>
                <CardContent className="p-4 flex-grow">
                  <CardTitle className="font-body text-xl mb-2">{resto.name}</CardTitle>
                  <div className="flex items-center text-muted-foreground text-sm gap-4">
                    <div className="flex items-center gap-1">
                      <Tags className="h-4 w-4" />
                      <span>{resto.cuisine}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Star className="h-4 w-4 text-yellow-500" />
                      <span>{resto.rating}</span>
                    </div>
                  </div>
                </CardContent>
                <div className="p-4 border-t bg-secondary/30">
                    <Badge>
                        <Clock className="mr-2 h-4 w-4" />
                        {resto.deliveryTime}
                    </Badge>
                </div>
              </Card>
            </Link>
          ))}
        </div>
      </div>
    </MainLayout>
  );
}
