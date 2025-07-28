
import { MainLayout } from "@/components/MainLayout";
import { AppHeader } from "@/components/AppHeader";
import { Locale } from "@/i18n-config";
import { getDictionary } from "@/lib/get-dictionary";
import dynamic from "next/dynamic";
import { Skeleton } from "@/components/ui/skeleton";

const AuthComponent = dynamic(() => import('@/components/Auth').then(mod => mod.Auth), {
  loading: () => (
    <div className="p-4 space-y-4 max-w-md mx-auto">
      <Skeleton className="h-10 w-full" />
      <Skeleton className="h-64 w-full" />
    </div>
  )
});


export default async function LoginPage({ params: { lang } }: { params: { lang: Locale }}) {
  const dictionary = await getDictionary(lang);

  return (
    <div className="min-h-screen bg-background">
      <AppHeader lang={lang} dictionary={dictionary} showBackButton />
      <main className="p-4 md:p-8 flex items-center justify-center">
        <AuthComponent dictionary={dictionary} />
      </main>
    </div>
  );
}

