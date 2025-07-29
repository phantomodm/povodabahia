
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
import { createPaymentIntent } from "@/app/actions/stripe";
import { StripeElementsOptions, loadStripe } from "@stripe/stripe-js";
import { Elements } from "@stripe/react-stripe-js";
import { StripeCheckoutForm } from "@/components/StripeCheckoutForm";


const stripePromise = loadStripe(process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY || '');


export default function CheckoutPage({ params: { lang } }: { params: { lang: Locale }}) {
  const [dictionary, setDictionary] = useState<any>(null);
  const { cart, loading: cartLoading } = useCart();
  const [clientSecret, setClientSecret] = useState("");

  useEffect(() => {
      const fetchDict = async () => {
          const d = await getDictionary(lang);
          setDictionary(d);
      }
      fetchDict();
  }, [lang]);

  useEffect(() => {
    if (cart.items.length > 0) {
      createPaymentIntent(cart.items)
        .then((data) => {
          if(data.clientSecret) {
            setClientSecret(data.clientSecret)
          }
        })
        .catch(console.error);
    }
  }, [cart.items]);


  const isLoading = !dictionary || cartLoading || (cart.items.length > 0 && !clientSecret);

  if (isLoading) {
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
  
  const options: StripeElementsOptions = {
    clientSecret,
    appearance: {
        theme: 'stripe',
    }
  };


  return (
    <MainLayout lang={lang} dictionary={dictionary}>
      <AppHeader lang={lang} dictionary={dictionary} showBackButton />
      {cart.items.length > 0 ? (
          <div className="p-4">
            {clientSecret && (
                <Elements options={options} stripe={stripePromise}>
                    <StripeCheckoutForm cart={cart} dictionary={dictionary}/>
                </Elements>
            )}
          </div>
      ) : (
          <div className="p-8 text-center">
              <h2 className="text-2xl font-headline">Seu carrinho está vazio</h2>
              <p className="text-muted-foreground">Adicione alguns produtos para começar.</p>
          </div>
      )}
    </MainLayout>
  );
}
