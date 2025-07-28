
import { MainLayout } from "@/components/MainLayout";
import { AppHeader } from "@/components/AppHeader";
import { Locale } from "@/i18n-config";
import { getDictionary } from "@/lib/get-dictionary";
import dynamic from 'next/dynamic';
import { Skeleton } from "@/components/ui/skeleton";

const RestaurantMenu = dynamic(() => import('@/components/RestaurantMenu').then(mod => mod.RestaurantMenu), {
  loading: () => (
     <div className="space-y-4 p-4">
      <Skeleton className="h-48 w-full" />
      <Skeleton className="h-12 w-full" />
      <Skeleton className="h-64 w-full" />
    </div>
  ),
});

const getRestaurantData = async () => {
    // In a real app, you would fetch this from a database based on restaurantId
    return {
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
            { id: "i1", name: "Acarajé Tradicional", description: "Com vatapá, caruru, camarão seco e salada.", price: 15.00 },
            { id: "i2", name: "Acarajé com Camarão Extra", description: "O dobro de camarão para quem ama.", price: 20.00 },
          ]
        },
        {
          id: "m2",
          category: "Bebidas",
          items: [
            { id: "i3", name: "Refrigerante Lata", description: "Coca-cola, Guaraná ou Fanta.", price: 5.00 },
            { id: "i4", name: "Água de Coco", description: "Natural e geladinha.", price: 7.00 },
          ]
        }
      ]
    };
}


export default async function RestaurantPage({ params: { lang, restaurantId } }: { params: { lang: Locale, restaurantId: string }}) {
  const dictionary = await getDictionary(lang);
  const restaurant = await getRestaurantData();

  return (
    <MainLayout lang={lang} dictionary={dictionary}>
      <AppHeader lang={lang} dictionary={dictionary} showBackButton />
      <RestaurantMenu restaurant={restaurant} dictionary={dictionary} lang={lang} />
    </MainLayout>
  );
}
