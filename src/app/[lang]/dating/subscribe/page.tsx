
'use client';

import { AppHeader } from "@/components/AppHeader";
import { MainLayout } from "@/components/MainLayout";
import { Locale } from "@/i18n-config";
import { getDictionary } from "@/lib/get-dictionary";
import { Skeleton } from "@/components/ui/skeleton";
import { useEffect, useState } from "react";
import { createSubscription } from "@/app/actions/stripe";
import { StripeElementsOptions, loadStripe } from "@stripe/stripe-js";
import { Elements } from "@stripe/react-stripe-js";
import { StripeCheckoutForm } from "@/components/StripeCheckoutForm";

const stripePromise = loadStripe(process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY || '');

function SubscriptionCheckoutPageClient({ dictionary }: { dictionary: any }) {
  const [clientSecret, setClientSecret] = useState("");
  const t = dictionary.dating;

  useEffect(() => {
    createSubscription('premium') // 'premium' is a placeholder for the plan ID
      .then((data) => {
        if (data.clientSecret) {
          setClientSecret(data.clientSecret);
        }
      })
      .catch(console.error);
  }, []);

  const options: StripeElementsOptions = {
    clientSecret,
    appearance: {
      theme: 'stripe',
    }
  };

  return (
    <div className="p-4 md:p-8 max-w-2xl mx-auto">
      <h1 className="text-3xl font-headline text-primary mb-2">{t.premiumPlan.title}</h1>
      <p className="text-muted-foreground mb-6">Finalize seu pagamento para ter acesso a todos os benefícios exclusivos.</p>
      {clientSecret && (
        <Elements options={options} stripe={stripePromise}>
          <StripeCheckoutForm 
            dictionary={dictionary} 
            isSubscription={true} 
            totalAmount={15.00}
          />
        </Elements>
      )}
      {!clientSecret && (
        <div className="space-y-4">
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-full" />
        </div>
      )}
    </div>
  );
}

export default function SubscriptionCheckoutPage({ params: { lang } }: { params: { lang: Locale } }) {
  const [dictionary, setDictionary] = useState<any>(null);

  useEffect(() => {
    const fetchDict = async () => {
      const d = await getDictionary(lang);
      setDictionary(d);
    }
    fetchDict();
  }, [lang]);

  if (!dictionary) {
    return (
      <div className="flex flex-col min-h-screen">
        <header className="p-4 border-b">
          <Skeleton className="h-10 w-full" />
        </header>
        <main className="flex-1 p-4">
          <Skeleton className="h-[calc(100vh-150px)] w-full" />
        </main>
      </div>
    )
  }

  return (
    <MainLayout lang={lang} dictionary={dictionary}>
      <AppHeader lang={lang} dictionary={dictionary} showBackButton />
      <SubscriptionCheckoutPageClient dictionary={dictionary} />
    </MainLayout>
  );
}
