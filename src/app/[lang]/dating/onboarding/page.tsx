
import { MainLayout } from "@/components/MainLayout";
import { AppHeader } from "@/components/AppHeader";
import { Locale } from "@/i18n-config";
import { getDictionary } from "@/lib/get-dictionary";
import dynamic from "next/dynamic";
import { Skeleton } from "@/components/ui/skeleton";

const DatingOnboarding = dynamic(() => import('@/components/DatingOnboarding').then(mod => mod.DatingOnboarding), {
  loading: () => (
    <div className="p-4 space-y-4">
      <Skeleton className="h-8 w-1/4" />
      <Skeleton className="h-96 w-full" />
      <div className="flex justify-between">
        <Skeleton className="h-10 w-24" />
        <Skeleton className="h-10 w-24" />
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
