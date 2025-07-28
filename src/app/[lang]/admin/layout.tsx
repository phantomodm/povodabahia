import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { AppHeader } from "@/components/AppHeader";
import { Locale } from "@/i18n-config";
import { getDictionary } from "@/lib/get-dictionary";

export default async function AdminLayout({
  children,
  params: { lang },
}: {
  children: React.ReactNode;
  params: { lang: Locale };
}) {
  const dictionary = await getDictionary(lang);
  return (
    <div className="dark bg-background text-foreground min-h-screen">
      <AppHeader showBackButton lang={lang} dictionary={dictionary} />
      <main className="p-4 md:p-8">
        {children}
      </main>
    </div>
  )
}
