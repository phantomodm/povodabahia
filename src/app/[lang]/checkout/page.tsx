
import { MainLayout } from "@/components/MainLayout";
import { AppHeader } from "@/components/AppHeader";
import { Locale } from "@/i18n-config";
import { getDictionary } from "@/lib/get-dictionary";
import dynamic from "next/dynamic";
import { Skeleton } from "@/components/ui/skeleton";

const Checkout = dynamic(() => import('@/components/Checkout').then(mod => mod.Checkout), {
  loading: () => (
    <div className="p-4 space-y-4">
      <Skeleton className="h-10 w-1/2" />
      <Skeleton className="h-40 w-full" />
      <Skeleton className="h-64 w-full" />
      <Skeleton className="h-24 w-full" />
    </div>
  )
});


export default async function CheckoutPage({ params: { lang } }: { params: { lang: Locale }}) {
  const dictionary = await getDictionary(lang);
  
  // In a real app, cart data would be fetched from a global state or server session
  const cartData = {
    items: [
      { id: "i1", name: "Acarajé Tradicional", price: 15.00, quantity: 2 },
      { id: "i4", name: "Água de Coco", price: 7.00, quantity: 1 },
    ],
    deliveryFee: 5.00,
  }

  return (
    <MainLayout lang={lang} dictionary={dictionary}>
      <AppHeader lang={lang} dictionary={dictionary} showBackButton />
      <Checkout cart={cartData} dictionary={dictionary} />
    </MainLayout>
  );
}
