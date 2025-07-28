import { AppHeader } from "@/components/AppHeader";
import { MainLayout } from "@/components/MainLayout";
import { getDictionary } from "@/lib/get-dictionary";
import { Locale } from "@/i18n-config";
import { Heart } from "lucide-react";

export default async function DatingPage({ params: { lang } }: { params: { lang: Locale }}) {
  const dictionary = await getDictionary(lang);
  const t = dictionary.dating;

  return (
    <MainLayout lang={lang} dictionary={dictionary}>
      <AppHeader lang={lang} dictionary={dictionary} />
      <div className="p-4 flex flex-col items-center justify-center text-center h-[calc(100vh-150px)]">
        <Heart className="w-24 h-24 text-primary/20 mb-4" />
        <h1 className="text-3xl font-headline text-primary">{t.title}</h1>
        <p className="text-muted-foreground mt-2">{t.description}</p>
      </div>
    </MainLayout>
  );
}
