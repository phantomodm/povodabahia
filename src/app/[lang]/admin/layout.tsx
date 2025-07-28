import Link from "next/link";
import { ArrowLeft, BarChart2, Shield } from "lucide-react";
import { AppHeader } from "@/components/AppHeader";
import { Locale } from "@/i18n-config";
import { getDictionary } from "@/lib/get-dictionary";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { AdminTabs } from "@/components/AdminTabs";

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
      <main className="p-4 md:p-8 max-w-5xl mx-auto">
         <div className="space-y-4 mb-8">
            <h1 className="text-3xl font-headline text-primary">Painel de Administração</h1>
            <p className="text-muted-foreground">Gerencie o conteúdo, as configurações e as estatísticas do aplicativo.</p>
        </div>
        <AdminTabs lang={lang} />
        <div className="mt-6">
            {children}
        </div>
      </main>
    </div>
  )
}
