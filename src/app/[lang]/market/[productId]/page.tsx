
import Image from "next/image";
import { MainLayout } from "@/components/MainLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Star, Truck, Shield, Heart, ShoppingCart, MessageSquare, PlusCircle, MinusCircle } from "lucide-react";
import { AppHeader } from "@/components/AppHeader";
import { Locale } from "@/i18n-config";
import { getDictionary } from "@/lib/get-dictionary";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from "@/components/ui/carousel";

const product = {
  id: "1",
  name: "Bolsa de Palha Artesanal",
  seller: {
    name: "Artesanato da Ilha",
    rating: 4.9,
    reviews: 256,
    avatar: "https://i.pravatar.cc/150?u=a042581f4e29026704d",
  },
  price: "R$ 75,00",
  images: [
    { id: "1", url: "https://placehold.co/600x600", hint: "straw bag" },
    { id: "2", url: "https://placehold.co/600x600", hint: "straw bag detail" },
    { id: "3", url: "https://placehold.co/600x600", hint: "straw bag lifestyle" },
  ],
  description: "Bolsa de palha de buriti trançada à mão por artesãs locais da Ilha de Boipeba. Perfeita para a praia e para o dia a dia, com um toque rústico e elegante.",
  reviews: {
      average: 4.8,
      count: 42,
  }
};


export default async function ProductPage({ params: { lang, productId } }: { params: { lang: Locale, productId: string }}) {
  const dictionary = await getDictionary(lang);
  const t = dictionary.market;

  return (
    <MainLayout lang={lang} dictionary={dictionary}>
      <AppHeader lang={lang} dictionary={dictionary} showBackButton />
      <div>
        <Carousel className="w-full">
          <CarouselContent>
            {product.images.map((image) => (
              <CarouselItem key={image.id}>
                <Image
                    src={image.url}
                    alt={product.name}
                    width={600}
                    height={600}
                    className="w-full aspect-square object-cover"
                    data-ai-hint={image.hint}
                />
              </CarouselItem>
            ))}
          </CarouselContent>
          <CarouselPrevious className="absolute left-4" />
          <CarouselNext className="absolute right-4" />
        </Carousel>

        <div className="p-4 space-y-6">
            <div>
                <h1 className="text-2xl font-bold font-body">{product.name}</h1>
                <div className="flex items-center text-muted-foreground text-sm gap-2 mt-1">
                    <div className="flex items-center gap-1">
                        <Star className="h-4 w-4 text-yellow-500" />
                        <span>{product.reviews.average} ({product.reviews.count} {t.reviews})</span>
                    </div>
                </div>
                 <p className="text-3xl font-bold text-primary mt-2">{product.price}</p>
            </div>

            <Card>
                <CardContent className="p-4 flex items-center gap-3">
                    <Avatar>
                        <AvatarImage src={product.seller.avatar}/>
                        <AvatarFallback>{product.seller.name.charAt(0)}</AvatarFallback>
                    </Avatar>
                    <div>
                        <p className="font-bold">{product.seller.name}</p>
                        <div className="flex items-center text-xs text-muted-foreground gap-1">
                            <Star className="h-3 w-3 text-yellow-500" />
                            <span>{product.seller.rating} ({product.seller.reviews} {t.ratings})</span>
                        </div>
                    </div>
                    <Button variant="outline" className="ml-auto">{t.viewShop}</Button>
                </CardContent>
            </Card>
            
            <div>
                <h2 className="font-bold text-lg mb-2">{t.descriptionTitle}</h2>
                <p className="text-muted-foreground">{product.description}</p>
            </div>

            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2 border rounded-md p-1">
                  <Button variant="ghost" size="icon" className="h-8 w-8"><MinusCircle className="h-5 w-5"/></Button>
                  <span className="font-bold text-lg w-8 text-center">1</span>
                  <Button variant="ghost" size="icon" className="h-8 w-8"><PlusCircle className="h-5 w-5"/></Button>
              </div>
              <Button className="flex-grow h-12 text-lg bg-accent hover:bg-accent/90">
                <ShoppingCart className="mr-2 h-6 w-6" />
                {t.addToCart}
              </Button>
            </div>
        </div>
      </div>
      <div className="fixed bottom-16 left-0 right-0 p-2 bg-background/80 backdrop-blur-sm border-t flex gap-2">
            <Button variant="outline" size="icon" className="h-12 w-12"><Heart/></Button>
            <Button variant="outline" className="flex-grow h-12"><MessageSquare className="mr-2"/> {t.chatWithSeller}</Button>
      </div>
    </MainLayout>
  );
}
