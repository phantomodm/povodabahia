
import Image from "next/image";
import { MainLayout } from "@/components/MainLayout";
import { AppHeader } from "@/components/AppHeader";
import { Locale } from "@/i18n-config";
import { getDictionary } from "@/lib/get-dictionary";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Landmark } from "lucide-react";
import { ThingsToDo } from "../ThingsToDo";
import { useLocation } from "@/hooks/use-location";

export function TouristHome({
  lang,
  dictionary,
}: {
  lang: Locale;
  dictionary: Awaited<ReturnType<typeof getDictionary>>;
}) {
  const t = dictionary.tourism;
  const { city } = useLocation();

  return (
    <MainLayout lang={lang} dictionary={dictionary}>
      <AppHeader lang={lang} dictionary={dictionary} />
      <div className="p-4 space-y-8 max-w-4xl mx-auto">
        <header className="text-center">
            <Landmark className="w-16 h-16 mx-auto text-primary" />
            <h1 className="text-4xl font-headline mt-4">{t.title} em {city}</h1>
            <p className="text-muted-foreground mt-2">{t.description}</p>
        </header>

        <ThingsToDo />

      </div>
    </MainLayout>
  );
}
