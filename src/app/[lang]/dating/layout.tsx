
import { AppHeader } from "@/components/AppHeader";
import { MainLayout } from "@/components/MainLayout";
import { getDictionary } from "@/lib/get-dictionary";
import { Locale } from "@/i18n-config";
import Link from "next/link";
import { Heart, Sparkles, Star } from "lucide-react";
import { DatingNav } from "@/components/DatingNav";

export default async function DatingLayout({
  children,
  params: { lang },
}: {
  children: React.ReactNode;
  params: { lang: Locale };
}) {
  const dictionary = await getDictionary(lang);
  
  return (
    <MainLayout lang={lang} dictionary={dictionary}>
      <AppHeader lang={lang} dictionary={dictionary} />
      <div className="p-4">
        <DatingNav lang={lang} dictionary={dictionary} />
        <div className="mt-4">
          {children}
        </div>
      </div>
    </MainLayout>
  );
}
