
'use client';

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { getDictionary } from "@/lib/get-dictionary";
import { Locale } from "@/i18n-config";
import { Check, Heart, Star } from "lucide-react";
import { cn } from "@/lib/utils";
import Link from "next/link";
import { useFeatureFlag } from "@/hooks/use-feature-flag";
import { useEffect, useState } from "react";

const Plan = ({
  plan,
  lang,
  isPremium = false
}: {
  plan: {
    title: string;
    price: string;
    features: string[];
    action: string;
    popular?: string;
  };
  lang: Locale;
  isPremium?: boolean;
}) => (
  <Card className={cn("flex flex-col", isPremium && "border-primary border-2")}>
    <CardHeader className="p-6">
      {isPremium && (
        <div className="flex justify-center">
            <div className="inline-flex items-center gap-2 bg-primary text-primary-foreground px-3 py-1 rounded-full text-sm font-semibold mb-4">
                <Star className="w-4 h-4" />
                {plan.popular}
            </div>
        </div>
      )}
      <CardTitle className="font-headline text-2xl text-center">{plan.title}</CardTitle>
      <p className="text-4xl font-bold text-center text-primary">{plan.price}</p>
    </CardHeader>
    <CardContent className="flex-grow p-6 pt-0">
      <div className="space-y-3">
        {plan.features.map((feature, index) => (
          <div key={index} className="flex items-start gap-3">
            <Check className="w-5 h-5 text-green-500 flex-shrink-0 mt-1" />
            <p className="text-muted-foreground">{feature}</p>
          </div>
        ))}
      </div>
    </CardContent>
    <div className="p-6 pt-0">
       <Link href={`/${lang}/dating/subscribe`} className="w-full">
        <Button size="lg" className={cn("w-full h-12 text-lg", isPremium ? "bg-primary hover:bg-primary/90" : "bg-accent hover:bg-accent/90")}>
              {plan.action}
        </Button>
       </Link>
    </div>
  </Card>
);

export default function DatingPage({ params: { lang } }: { params: { lang: Locale }}) {
  const [dictionary, setDictionary] = useState<any>(null);
  const caminhosConectadosEnabled = useFeatureFlag('dating_caminhos_conectados_enabled');

  useEffect(() => {
    const fetchDict = async () => {
        const d = await getDictionary(lang);
        setDictionary(d);
    }
    fetchDict();
  }, [lang]);

  if (!dictionary) {
      return <div>Carregando...</div>
  }

  const t = dictionary.dating;

  const essentialPlanFeatures = t.essentialPlan.features;

  const premiumPlanFeatures = [
      ...t.premiumPlan.base_features,
      ...(caminhosConectadosEnabled ? [t.premiumPlan.connected_paths_feature] : []),
      ...t.premiumPlan.other_features,
  ];

  const essentialPlan = {
    title: t.essentialPlan.title,
    price: t.essentialPlan.price,
    features: essentialPlanFeatures,
    action: t.essentialPlan.action
  };

  const premiumPlan = {
    title: t.premiumPlan.title,
    price: t.premiumPlan.price,
    features: premiumPlanFeatures,
    action: t.premiumPlan.action,
    popular: t.premiumPlan.popular
  };

  return (
      <div className="flex flex-col items-center text-center space-y-8 max-w-4xl mx-auto">
        
        <div className="mt-8">
            <Heart className="w-20 h-20 text-primary mx-auto" />
            <h1 className="text-4xl font-headline text-primary mt-4">{t.title}</h1>
            <p className="text-muted-foreground mt-2 text-lg">{t.description}</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 w-full">
            <Plan plan={essentialPlan} lang={lang} />
            <Plan plan={premiumPlan} lang={lang} isPremium />
        </div>
        
        <div className="text-center text-muted-foreground text-xs pb-8">
            <p>{t.subscriptionTerms}</p>
        </div>

      </div>
  );
}
