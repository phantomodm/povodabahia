
'use client';

import { MainLayout } from "@/components/MainLayout";
import { AppHeader } from "@/components/AppHeader";
import { Locale } from "@/i18n-config";
import { getDictionary } from "@/lib/get-dictionary";
import dynamic from "next/dynamic";
import { Skeleton } from "@/components/ui/skeleton";
import { useCart } from "@/hooks/use-cart.tsx";
import type { Cart } from "@/hooks/use-cart.tsx";
import { useEffect, useState } from "react";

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


export default function CheckoutPage({ params: { lang } }: { params: { lang: Locale }}) {
  const [dictionary, setDictionary] = useState<any>(null);
  const { cart, loading: cartLoading } = useCart();

  useEffect(() => {
      const fetchDict = async () => {
          const d = await getDictionary(lang);
          setDictionary(d);
      }
      fetchDict();
  }, [lang]);

  if (!dictionary || cartLoading) {
     return (
        <div className="flex flex-col min-h-screen">
            <header className="p-4 border-b">
                <Skeleton className="h-10 w-full" />
            </header>
            <main className="flex-1 p-4">
                <div className="p-4 space-y-4">
                    <Skeleton className="h-10 w-1/2" />
                    <Skeleton className="h-40 w-full" />
                    <Skeleton className="h-64 w-full" />
                    <Skeleton className="h-24 w-full" />
                </div>
            </main>
        </div>
    )
  }
  
  // In a real app, this might come from a different source if cart is empty
  const cartData: Cart = cart.items.length > 0 ? cart : {
    items: [],
    deliveryFee: 5.00,
  }

  return (
    <MainLayout lang={lang} dictionary={dictionary}>
      <AppHeader lang={lang} dictionary={dictionary} showBackButton />
      {cartData.items.length > 0 ? (
          <Checkout cart={cartData} dictionary={dictionary} />
      ) : (
          <div className="p-8 text-center">
              <h2 className="text-2xl font-headline">Seu carrinho está vazio</h2>
              <p className="text-muted-foreground">Adicione alguns produtos para começar.</p>
          </div>
      )}
    </MainLayout>
  );
}
