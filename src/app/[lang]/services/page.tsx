
import Image from "next/image";
import Link from "next/link";
import { MainLayout } from "@/components/MainLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Search, Star, ChevronDown, Award, Briefcase } from "lucide-react";
import { AppHeader } from "@/components/AppHeader";
import { Locale } from "@/i18n-config";
import { getDictionary } from "@/lib/get-dictionary";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";

const providers = [
  {
    id: "1",
    name: "Encanador Veloz",
    category: "plumber",
    rating: 4.9,
    reviews: 125,
    verified: true,
    image: "https://placehold.co/600x400",
    hint: "plumber fixing sink"
  },
  {
    id: "2",
    name: "Eletricista Pro",
    category: "electrician",
    rating: 4.8,
    reviews: 98,
    verified: true,
    image: "https://placehold.co/600x400",
    hint: "electrician wiring"
  },
  {
    id: "3",
    name: "Salão de Beleza 'Dona Flor'",
    category: "beautician",
    rating: 5.0,
    reviews: 210,
    verified: false,
    image: "https://placehold.co/600x400",
    hint: "hair salon"
  },
  {
    id: "4",
    name: "Reforma Rápida",
    category: "builder",
    rating: 4.7,
    reviews: 75,
    verified: true,
    image: "https://placehold.co/600x400",
    hint: "construction worker"
  },
];

export default async function ServicesPage({ params: { lang } }: { params: { lang: Locale }}) {
  const dictionary = await getDictionary(lang);
  const t = dictionary.services;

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
          <Input placeholder={t.searchPlaceholder} className="pl-10 h-12 text-base" />
        </div>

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

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {providers.map((provider) => (
            <Link key={provider.id} href={`/${lang}/services/${provider.id}`} className="group">
              <Card className="overflow-hidden h-full flex flex-col hover:shadow-xl transition-shadow duration-300">
                <CardHeader className="p-0 relative">
                  <Image
                    src={provider.image}
                    alt={provider.name}
                    width={600}
                    height={300}
                    className="w-full h-40 object-cover transition-transform duration-300 group-hover:scale-105"
                    data-ai-hint={provider.hint}
                  />
                  {provider.verified && (
                    <Badge className="absolute top-2 right-2 bg-blue-500 text-white">
                      <Award className="mr-1 h-3 w-3" />
                      {t.verified}
                    </Badge>
                  )}
                </CardHeader>
                <CardContent className="p-4 flex-grow">
                  <CardTitle className="font-body text-xl mb-2">{provider.name}</CardTitle>
                   <Badge variant="secondary">{t.categories[provider.category as keyof typeof t.categories]}</Badge>
                </CardContent>
                <div className="p-4 border-t bg-secondary/30 flex items-center justify-between text-sm">
                    <div className="flex items-center gap-1">
                      <Star className="h-4 w-4 text-yellow-500" />
                      <span className="font-bold">{provider.rating}</span>
                      <span className="text-muted-foreground">({provider.reviews} {t.reviews})</span>
                    </div>
                </div>
              </Card>
            </Link>
          ))}
        </div>
      </div>
    </MainLayout>
  );
}
