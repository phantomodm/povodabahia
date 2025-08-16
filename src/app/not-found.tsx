
'use client';

import { AppHeader } from "@/components/AppHeader";
import { MainLayout } from "@/components/MainLayout";
import { Button } from "@/components/ui/button";
import { getDictionary } from "@/lib/get-dictionary";
import { i18n, Locale } from "@/i18n-config";
import { FileQuestion } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";


function getLocaleFromPathname(pathname: string): Locale {
    const segments = pathname.split('/');
    if (segments.length > 1 && i18n.locales.includes(segments[1] as Locale)) {
        return segments[1] as Locale;
    }
    return i18n.defaultLocale;
}

export default function NotFound() {
  const pathname = usePathname();
  const lang = getLocaleFromPathname(pathname);
  const [dictionary, setDictionary] = useState<any>(null);

  useEffect(() => {
    getDictionary(lang).then(setDictionary);
  }, [lang]);

  if (!dictionary) {
    // You can return a generic loading state or a simple unstyled message
    return <div>Loading...</div>;
  }

  return (
    <MainLayout lang={lang} dictionary={dictionary}>
      <AppHeader lang={lang} dictionary={dictionary} />
      <div className="flex flex-col items-center justify-center h-[calc(100vh-150px)] text-center p-4">
        <FileQuestion className="w-24 h-24 text-primary mb-4" />
        <h1 className="text-4xl font-headline mb-2">Página Não Encontrada</h1>
        <p className="text-muted-foreground mb-6">
          A página que você está procurando não existe ou foi movida.
        </p>
        <Button asChild>
          <Link href={`/${lang}/`}>Voltar para o Início</Link>
        </Button>
      </div>
    </MainLayout>
  );
}
