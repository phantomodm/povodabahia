

import { MainLayout } from "@/components/MainLayout";
import { AppHeader } from "@/components/AppHeader";
import { Locale } from "@/i18n-config";
import { getDictionary } from "@/lib/get-dictionary";
import { Briefcase, Wrench, Sparkles, Paintbrush, Plug, Droplets, User, Siren, Stethoscope, Bike, Dog, Cat, Hammer, Leaf } from "lucide-react";
import Link from "next/link";
import { ServiceSearch } from "@/components/ServiceSearch";
import { Card, CardContent } from "@/components/ui/card";

const serviceCategories = [
    { name: "Diarista", icon: Sparkles, query: "diarista" },
    { name: "Encanador", icon: Droplets, query: "encanador" },
    { name: "Eletricista", icon: Plug, query: "eletricista" },
    { name: "Veterinário", icon: Stethoscope, query: "veterinario" },
    { name: "Passeador de Cães", icon: Dog, query: "dogwalker" },
    { name: "Moto-entrega", icon: Bike, query: "bikedelivery" },
    { name: "Babá de Pet", icon: Cat, query: "petsitter" },
    { name: "Pintor", icon: Paintbrush, query: "pintor" },
    { name: "Pedreiro", icon: Wrench, query: "pedreiro" },
    { name: "Montador de Móveis", icon: Hammer, query: "montador" },
    { name: "Jardineiro", icon: Leaf, query: "jardineiro" },
    { name: "Autônomo", icon: User, query: "autonomo" }
];

export default async function ServicesLandingPage({ params: { lang } }: { params: { lang: Locale }}) {
  const dictionary = await getDictionary(lang);
  const t = dictionary.services;

  return (
    <MainLayout lang={lang} dictionary={dictionary}>
      <AppHeader lang={lang} dictionary={dictionary} />
      <div className="p-4 md:p-8 text-center space-y-12">
        <header className="max-w-3xl mx-auto">
          <Briefcase className="w-20 h-20 mx-auto text-primary" />
          <h1 className="text-4xl md:text-5xl font-headline mt-4">{t.title}</h1>
          <p className="text-muted-foreground mt-2 text-lg">{t.description}</p>
        </header>

        <section className="max-w-xl mx-auto">
            <ServiceSearch lang={lang} searchPlaceholder={t.searchPlaceholder} />
        </section>

        <Link href={`/${lang}/services/urgent`}>
            <Card className="max-w-xl mx-auto bg-destructive/10 border-destructive/50 hover:bg-destructive/20 cursor-pointer transition-colors">
                <CardContent className="p-4 flex items-center gap-4 text-destructive">
                    <Siren className="w-8 h-8" />
                    <div className="text-left">
                        <p className="font-bold text-lg">Precisa de Ajuda Imediata?</p>
                        <p className="text-sm">Encontre um profissional disponível agora mesmo.</p>
                    </div>
                </CardContent>
            </Card>
        </Link>
        
        <Card className="max-w-xl mx-auto bg-accent/10 border-accent/50">
            <CardContent className="p-4 flex flex-col md:flex-row items-center justify-between gap-4 text-accent-foreground">
                <div className="text-left">
                    <p className="font-bold text-lg text-accent">É um profissional?</p>
                    <p className="text-sm">Cadastre-se na nossa plataforma e encontre novos clientes!</p>
                </div>
                <Link href={`/${lang}/services/register`}>
                    <div className="bg-accent text-accent-foreground hover:bg-accent/90 font-bold py-2 px-4 rounded-md">
                        Cadastre-se Agora
                    </div>
                </Link>
            </CardContent>
        </Card>


        {serviceCategories.length > 0 && (
            <section>
                <h2 className="text-2xl font-headline mb-6">Ou navegue por categorias populares</h2>
                <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                    {serviceCategories.map((cat) => (
                        <Link key={cat.name} href={`/${lang}/services/search?query=${cat.query}`} className="group">
                            <div className="p-4 border rounded-lg hover:bg-primary/10 hover:shadow-lg transition-all duration-300 transform hover:-translate-y-1">
                                <cat.icon className="w-12 h-12 text-primary mx-auto mb-2" />
                                <p className="font-semibold">{cat.name}</p>
                            </div>
                        </Link>
                    ))}
                </div>
            </section>
        )}
      </div>
    </MainLayout>
  );
}
