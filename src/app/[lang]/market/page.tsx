
import Image from "next/image";
import Link from "next/link";
import { MainLayout } from "@/components/MainLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Search, ChevronDown, Store, BadgePercent } from "lucide-react";
import { AppHeader } from "@/components/AppHeader";
import { Locale } from "@/i18n-config";
import { getDictionary } from "@/lib/get-dictionary";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";

const products = [
  {
    id: "1",
    name: "Bolsa de Palha",
    seller: "Artesanato da Ilha",
    price: "R$ 75,00",
    image: "https://placehold.co/600x400",
    hint: "straw bag",
    category: "accessories"
  },
  {
    id: "2",
    name: "Berimbau Profissional",
    seller: "Mestre Bimba Souvenirs",
    price: "R$ 250,00",
    image: "https://placehold.co/600x400",
    hint: "berimbau instrument",
    category: "instruments"
  },
  {
    id: "3",
    name: "Pano da Costa",
    seller: "Tecelagem de Mainha",
    price: "R$ 120,00",
    image: "https://placehold.co/600x400",
    hint: "african fabric",
    category: "clothing"
  },
  {
    id: "4",
    name: "Escultura de Orixá em Madeira",
    seller: "Arte & Axé",
    price: "R$ 400,00",
    image: "https://placehold.co/600x400",
    hint: "wood sculpture",
    category: "decoration"
  },
];

export default async function MarketPage({ params: { lang } }: { params: { lang: Locale }}) {
  const dictionary = await getDictionary(lang);
  const t = dictionary.market;

  return (
    <MainLayout lang={lang} dictionary={dictionary}>
      <AppHeader lang={lang} dictionary={dictionary} />
      <div className="p-4 space-y-6">
        <div>
          <h1 className="text-3xl font-headline text-primary flex items-center gap-2">
            <Store className="w-8 h-8" />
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
            {t.filters.price}
          </Button>
          <Button variant="outline" className="flex-shrink-0">
            {t.filters.regional}
          </Button>
        </div>

        <div className="grid grid-cols-2 gap-4">
          {products.map((product) => (
            <Link key={product.id} href={`/${lang}/market/${product.id}`} className="group">
              <Card className="overflow-hidden h-full flex flex-col hover:shadow-xl transition-shadow duration-300">
                <CardHeader className="p-0 relative">
                  <Image
                    src={product.image}
                    alt={product.name}
                    width={600}
                    height={300}
                    className="w-full h-40 object-cover transition-transform duration-300 group-hover:scale-105"
                    data-ai-hint={product.hint}
                  />
                   <Badge variant="secondary" className="absolute top-2 left-2">{t.categories[product.category as keyof typeof t.categories]}</Badge>
                </CardHeader>
                <CardContent className="p-3 flex-grow">
                  <p className="font-bold text-base leading-tight">{product.name}</p>
                   <p className="text-xs text-muted-foreground mt-1">{product.seller}</p>
                </CardContent>
                <CardFooter className="p-3 pt-0">
                    <p className="font-bold text-primary text-lg">{product.price}</p>
                </CardFooter>
              </Card>
            </Link>
          ))}
        </div>
      </div>
    </MainLayout>
  );
}
