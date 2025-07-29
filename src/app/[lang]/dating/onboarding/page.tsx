

import { MainLayout } from "@/components/MainLayout";
import { AppHeader } from "@/components/AppHeader";
import { Locale } from "@/i18n-config";
import { getDictionary } from "@/lib/get-dictionary";
import dynamic from "next/dynamic";
import { Skeleton } from "@/components/ui/skeleton";

const DatingOnboarding = dynamic(() => import('@/components/DatingOnboarding').then(mod => mod.DatingOnboarding), {
  loading: () => (
    <div className="p-4 max-w-sm mx-auto space-y-4">
      <Skeleton className="w-full aspect-[9/16] rounded-xl" />
      <div className="flex justify-center gap-4">
        <Skeleton className="h-16 w-16 rounded-full" />
        <Skeleton className="h-20 w-20 rounded-full" />
        <Skeleton className="h-20 w-20 rounded-full" />
      </div>
    </div>
  ),
});


export default async function DatingOnboardingPage({ params: { lang } }: { params: { lang: Locale }}) {
  const dictionary = await getDictionary(lang);
  
  return (
    <MainLayout lang={lang} dictionary={dictionary}>
      <AppHeader lang={lang} dictionary={dictionary} showBackButton />
      <DatingOnboarding dictionary={dictionary} />
    </MainLayout>
  );
}
