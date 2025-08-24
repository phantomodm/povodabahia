

import { MainLayout } from "@/components/MainLayout";
import { AppHeader } from "@/components/AppHeader";
import { Locale } from "@/i18n-config";
import { getDictionary } from "@/lib/get-dictionary";
import { Briefcase, Siren } from "lucide-react";
import Link from "next/link";
import { ServiceSearch } from "@/components/ServiceSearch";
import { Card, CardContent } from "@/components/ui/card";
import Image from "next/image";

const serviceCategories = [
    { name: "Diarista", hint: "cleaning services", image: "https://placehold.co/600x400" },
    { name: "Encanador", hint: "plumber working", image: "https://placehold.co/600x400" },
    { name: "Eletricista", hint: "electrician wiring", image: "https://placehold.co/600x400" },
    { name: "Veterinário", hint: "veterinarian pet", image: "https://placehold.co/600x400" },
    { name: "Passeador de Cães", hint: "dog walker", image: "https://placehold.co/600x400" },
    { name: "Pintor", hint: "person painting wall", image: "https://placehold.co/600x400" },
    { name: "Montador de Móveis", hint: "furniture assembly", image: "https://placehold.co/600x400" },
    { name: "Jardineiro", hint: "gardener working", image: "https://placehold.co/600x400" },
];


export default async function ServicesLandingPage({ params: { lang } }: { params: { lang: Locale }}) {
  const dictionary = await getDictionary(lang);
  const t = dictionary.services;

  return (
    <MainLayout lang={lang} dictionary={dictionary}>
      <AppHeader lang={lang} dictionary={dictionary} />
      <div className="p-4 md:p-8 space-y-12">
        <header className="max-w-3xl mx-auto text-center py-8">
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
        
        <section>
            <h2 className="text-2xl font-headline mb-6 text-center">Ou navegue por categorias populares</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {serviceCategories.map((cat) => (
                    <Link key={cat.name} href={`/${lang}/services/search?query=${encodeURIComponent(cat.name)}`} className="group">
                        <Card className="overflow-hidden relative h-48 rounded-xl shadow-lg hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-1">
                            <Image
                                src={cat.image}
                                alt={cat.name}
                                fill
                                style={{objectFit: 'cover'}}
                                className="z-0 transition-transform duration-300 group-hover:scale-110"
                                data-ai-hint={cat.hint}
                            />
                            <div className="absolute inset-0 bg-black/50 z-10" />
                            <div className="relative z-20 flex items-center justify-center h-full">
                                <h3 className="text-2xl font-bold text-white font-headline">{cat.name}</h3>
                            </div>
                        </Card>
                    </Link>
                ))}
            </div>
        </section>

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

      </div>
    </MainLayout>
  );
}
