
'use client';

import { AppHeader } from "@/components/AppHeader";
import { MainLayout } from "@/components/MainLayout";
import { Locale } from "@/i18n-config";
import { getDictionary } from "@/lib/get-dictionary";
import { Skeleton } from "@/components/ui/skeleton";
import { useEffect, useState } from "react";
import { createPaymentIntentForService } from "@/app/actions/stripe";
import { StripeElementsOptions, loadStripe } from "@stripe/stripe-js";
import { Elements } from "@stripe/react-stripe-js";
import { StripeCheckoutForm } from "@/components/StripeCheckoutForm";
import { doc, getDoc } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Check, User, Wrench } from "lucide-react";
import { sanitizeAndLinkify } from "@/lib/sanitize";


const stripePromise = loadStripe(process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY || '');


export default function ServiceRequestCheckoutPage({ params: { lang, serviceRequestId } }: { params: { lang: Locale, serviceRequestId: string }}) {
  const [dictionary, setDictionary] = useState<any>(null);
  const [request, setRequest] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [clientSecret, setClientSecret] = useState("");
  
  const sanitizedRequestId = sanitizeAndLinkify(serviceRequestId);

  useEffect(() => {
      const fetchDictAndRequest = async () => {
          setLoading(true);
          const d = await getDictionary(lang);
          setDictionary(d);

          if (sanitizedRequestId) {
            const docRef = doc(db, "immediate_requests", sanitizedRequestId);
            const docSnap = await getDoc(docRef);
            if (docSnap.exists()) {
                const reqData = docSnap.data();
                setRequest({id: docSnap.id, ...reqData});

                // Create Payment Intent
                const paymentIntentResult = await createPaymentIntentForService(sanitizedRequestId);
                if (paymentIntentResult.clientSecret) {
                    setClientSecret(paymentIntentResult.clientSecret);
                } else {
                    console.error(paymentIntentResult.error);
                }
            }
          }
          setLoading(false);
      }
      fetchDictAndRequest();
  }, [lang, sanitizedRequestId]);

  const isLoading = !dictionary || loading || !clientSecret || !request;

  if (isLoading) {
     return (
        <MainLayout lang={lang} dictionary={dictionary || {}}>
             <AppHeader lang={lang} dictionary={dictionary || {}} showBackButton />
            <div className="p-4 space-y-4 max-w-lg mx-auto">
                <Skeleton className="h-10 w-1/2" />
                <Skeleton className="h-40 w-full" />
                <Skeleton className="h-64 w-full" />
            </div>
        </MainLayout>
    )
  }
  
  const options: StripeElementsOptions = {
    clientSecret,
    appearance: {
        theme: 'stripe',
    }
  };

  const t = dictionary.checkout;

  return (
    <MainLayout lang={lang} dictionary={dictionary}>
      <AppHeader lang={lang} dictionary={dictionary} showBackButton />
      <div className="p-4 max-w-lg mx-auto space-y-6">
        <div>
            <h1 className="text-3xl font-headline text-primary">Confirmar Serviço</h1>
            <p className="text-muted-foreground">Finalize o pagamento da taxa inicial para que o profissional se desloque até você.</p>
        </div>

        <Card>
            <CardHeader>
                <CardTitle className="flex items-center gap-2"><Wrench className="w-5 h-5" /> Detalhes do Serviço</CardTitle>
            </CardHeader>
             <CardContent>
                <p className="font-bold">{request.serviceType}</p>
                <p className="text-sm text-muted-foreground whitespace-pre-wrap mt-1">{request.description}</p>
            </CardContent>
        </Card>

        <Card>
             <CardHeader>
                <CardTitle className="flex items-center gap-2"><User className="w-5 h-5" /> Profissional Designado</CardTitle>
            </CardHeader>
            <CardContent>
                 <p className="font-bold">{request.providerName || "Nome não encontrado"}</p>
            </CardContent>
        </Card>

        <Card>
            <CardHeader>
                <CardTitle>Taxas Iniciais</CardTitle>
                <CardDescription>Esta taxa cobre o deslocamento do profissional e o uso da plataforma.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-2 text-sm">
                <div className="flex justify-between">
                    <p>Taxa de Deslocamento:</p>
                    <p className="font-mono">R$ {request.fees.transportation.toFixed(2)}</p>
                </div>
                <div className="flex justify-between">
                    <p>Taxa da Plataforma:</p>
                    <p className="font-mono">R$ {request.fees.platform.toFixed(2)}</p>
                </div>
                 <div className="flex justify-between font-bold text-base pt-2 border-t">
                    <p>Total a Pagar Agora:</p>
                    <p className="font-mono">R$ {request.totalAmount.toFixed(2)}</p>
                </div>
            </CardContent>
        </Card>
      
        <Elements options={options} stripe={stripePromise}>
            <StripeCheckoutForm 
                dictionary={dictionary} 
                isService={true} 
                serviceRequestId={sanitizedRequestId}
                totalAmount={request.totalAmount}
            />
        </Elements>
      </div>
    </MainLayout>
  );
}
