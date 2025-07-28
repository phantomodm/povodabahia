
import { MainLayout } from "@/components/MainLayout";
import { AppHeader } from "@/components/AppHeader";
import { Locale } from "@/i18n-config";
import { getDictionary } from "@/lib/get-dictionary";
import { Checkout } from "@/components/Checkout";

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

