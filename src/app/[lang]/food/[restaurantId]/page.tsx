
import Image from "next/image";
import { MainLayout } from "@/components/MainLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Star, Clock, PlusCircle, MinusCircle, ShoppingCart } from "lucide-react";
import { AppHeader } from "@/components/AppHeader";
import { Locale } from "@/i18n-config";
import { getDictionary } from "@/lib/get-dictionary";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";

const restaurant = {
  id: "1",
  name: "Acarajé da Dinha",
  cuisine: "Baiana",
  rating: 4.8,
  deliveryTime: "25-35 min",
  image: "https://placehold.co/1200x400",
  hint: "acaraje food stall",
  menu: [
    {
      id: "m1",
      category: "Acarajés",
      items: [
        { id: "i1", name: "Acarajé Tradicional", description: "Com vatapá, caruru, camarão seco e salada.", price: "R$ 15,00" },
        { id: "i2", name: "Acarajé com Camarão Extra", description: "O dobro de camarão para quem ama.", price: "R$ 20,00" },
      ]
    },
    {
      id: "m2",
      category: "Bebidas",
      items: [
        { id: "i3", name: "Refrigerante Lata", description: "Coca-cola, Guaraná ou Fanta.", price: "R$ 5,00" },
        { id: "i4", name: "Água de Coco", description: "Natural e geladinha.", price: "R$ 7,00" },
      ]
    }
  ]
};


export default async function RestaurantPage({ params: { lang, restaurantId } }: { params: { lang: Locale, restaurantId: string }}) {
  const dictionary = await getDictionary(lang);
  const t = dictionary.food;

  return (
    <MainLayout lang={lang} dictionary={dictionary}>
      <AppHeader lang={lang} dictionary={dictionary} showBackButton />
      <div>
        <div className="relative">
            <Image
                src={restaurant.image}
                alt={restaurant.name}
                width={1200}
                height={400}
                className="w-full h-48 object-cover"
                data-ai-hint={restaurant.hint}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-background to-transparent" />
        </div>
        <div className="p-4 -mt-12">
            <Card className="p-4">
                <h1 className="text-3xl font-headline text-primary">{restaurant.name}</h1>
                <div className="flex items-center text-muted-foreground text-sm gap-4 mt-1">
                    <div className="flex items-center gap-1">
                        <Star className="h-4 w-4 text-yellow-500" />
                        <span>{restaurant.rating}</span>
                    </div>
                    <span>•</span>
                    <span>{restaurant.cuisine}</span>
                    <span>•</span>
                    <div className="flex items-center gap-1">
                        <Clock className="h-4 w-4" />
                        <span>{restaurant.deliveryTime}</span>
                    </div>
                </div>
            </Card>
        </div>

        <div className="p-4 pt-0 space-y-6">
            {restaurant.menu.map(category => (
                <div key={category.id}>
                    <h2 className="text-2xl font-headline mb-4">{category.category}</h2>
                    <div className="space-y-4">
                        {category.items.map(item => (
                            <Card key={item.id}>
                                <CardContent className="p-4 flex items-center justify-between">
                                    <div className="flex-grow">
                                        <p className="font-bold">{item.name}</p>
                                        <p className="text-sm text-muted-foreground">{item.description}</p>
                                        <p className="font-bold text-primary mt-1">{item.price}</p>
                                    </div>
                                    <div className="flex items-center gap-3">
                                        <Button variant="ghost" size="icon"><MinusCircle className="h-5 w-5"/></Button>
                                        <span className="font-bold text-lg">0</span>
                                        <Button variant="ghost" size="icon"><PlusCircle className="h-5 w-5"/></Button>
                                    </div>
                                </CardContent>
                            </Card>
                        ))}
                    </div>
                </div>
            ))}
        </div>
      </div>
        <div className="fixed bottom-16 left-0 right-0 p-4 bg-background border-t">
            <Button className="w-full h-12 text-lg bg-accent hover:bg-accent/90">
                <ShoppingCart className="mr-2 h-6 w-6" />
                {t.viewCart} (R$ 0,00)
            </Button>
        </div>
    </MainLayout>
  );
}
