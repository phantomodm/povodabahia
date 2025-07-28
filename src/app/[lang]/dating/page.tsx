
import { AppHeader } from "@/components/AppHeader";
import { MainLayout } from "@/components/MainLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getDictionary } from "@/lib/get-dictionary";
import { Locale } from "@/i18n-config";
import { CheckCircle, Heart, Lock } from "lucide-react";

export default async function DatingPage({ params: { lang } }: { params: { lang: Locale }}) {
  const dictionary = await getDictionary(lang);
  const t = dictionary.dating;

  const benefits = [
    { text: t.benefit1, icon: Heart },
    { text: t.benefit2, icon: Lock },
    { text: t.benefit3, icon: CheckCircle },
  ];

  return (
    <MainLayout lang={lang} dictionary={dictionary}>
      <AppHeader lang={lang} dictionary={dictionary} />
      <div className="p-4 flex flex-col items-center justify-center text-center space-y-6 max-w-2xl mx-auto">
        
        <div className="mt-8">
            <Heart className="w-20 h-20 text-primary mx-auto" />
            <h1 className="text-4xl font-headline text-primary mt-4">{t.title}</h1>
            <p className="text-muted-foreground mt-2 text-lg">{t.description}</p>
        </div>

        <Card className="w-full text-left">
            <CardHeader>
                <CardTitle className="font-headline text-2xl">{t.whySubscribe}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
                {benefits.map((benefit, index) => (
                    <div key={index} className="flex items-start gap-3">
                        <benefit.icon className="w-6 h-6 text-accent flex-shrink-0 mt-1"/>
                        <p className="text-muted-foreground">{benefit.text}</p>
                    </div>
                ))}
            </CardContent>
        </Card>

        <div className="w-full py-4">
            <Button size="lg" className="w-full h-14 text-xl bg-accent hover:bg-accent/90">
                {t.subscribeAction}
            </Button>
            <p className="text-xs text-muted-foreground mt-2">{t.subscribeTerms}</p>
        </div>

      </div>
    </MainLayout>
  );
}
