
import Image from "next/image";
import { MainLayout } from "@/components/MainLayout";
import { AppHeader } from "@/components/AppHeader";
import { Locale } from "@/i18n-config";
import { getDictionary } from "@/lib/get-dictionary";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Landmark } from "lucide-react";

export default async function TourismPage({ params: { lang } }: { params: { lang: Locale }}) {
  const dictionary = await getDictionary(lang);
  const t = dictionary.tourism;

  const locations = [
    {
      id: "pelourinho",
      image: "https://placehold.co/600x400",
      hint: "pelourinho salvador"
    },
    {
      id: "elevador_lacerda",
      image: "https://placehold.co/600x400",
      hint: "lacerda elevator"
    },
    {
      id: "farol_da_barra",
      image: "https://placehold.co/600x400",
      hint: "farol da barra"
    },
    {
      id: "mercado_modelo",
      image: "https://placehold.co/600x400",
      hint: "mercado modelo"
    }
  ];

  return (
    <MainLayout lang={lang} dictionary={dictionary}>
      <AppHeader lang={lang} dictionary={dictionary} />
      <div className="p-4 space-y-8 max-w-7xl mx-auto">
        <header className="text-center">
            <Landmark className="w-16 h-16 mx-auto text-primary" />
            <h1 className="text-4xl font-headline mt-4">{t.title}</h1>
            <p className="text-muted-foreground mt-2">{t.description}</p>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="md:col-span-2 space-y-6">
                {locations.map(loc => {
                    const locData = t.locations[loc.id as keyof typeof t.locations];
                    return (
                        <Card key={loc.id} className="overflow-hidden">
                            <CardHeader className="p-0">
                                <Image
                                    src={loc.image}
                                    alt={locData.title}
                                    width={800}
                                    height={300}
                                    className="w-full h-48 object-cover"
                                    data-ai-hint={loc.hint}
                                />
                            </CardHeader>
                            <CardContent className="p-6">
                                <CardTitle className="font-headline text-3xl text-primary">{locData.title}</CardTitle>
                                <CardDescription className="mt-2 text-base">{locData.description}</CardDescription>
                                
                                <Accordion type="single" collapsible className="w-full mt-4">
                                    <AccordionItem value="history">
                                        <AccordionTrigger className="text-lg font-semibold">{t.history}</AccordionTrigger>
                                        <AccordionContent className="text-muted-foreground pt-2">
                                            {locData.history}
                                        </AccordionContent>
                                    </AccordionItem>
                                </Accordion>
                            </CardContent>
                        </Card>
                    )
                })}
            </div>
            <aside className="md:col-span-1 space-y-6" aria-labelledby="advertisers-heading">
                <Card className="sticky top-20">
                    <CardHeader>
                        <CardTitle id="advertisers-heading">Anunciantes</CardTitle>
                        <CardDescription>Espaço reservado para futuros anunciantes.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="bg-muted h-64 rounded-md flex items-center justify-center">
                           <p className="text-muted-foreground text-sm">Anúncio Aqui</p>
                        </div>
                    </CardContent>
                </Card>
            </aside>
        </div>
      </div>
    </MainLayout>
  );
}
