
import { MainLayout } from "@/components/MainLayout";
import { AppHeader } from "@/components/AppHeader";
import { Locale } from "@/i18n-config";
import { getDictionary } from "@/lib/get-dictionary";
import { ServiceWorkerOnboarding } from "@/components/ServiceWorkerOnboarding";

export default async function ServiceWorkerRegisterPage({ params: { lang } }: { params: { lang: Locale }}) {
  const dictionary = await getDictionary(lang);
  
  return (
    <MainLayout lang={lang} dictionary={dictionary}>
      <AppHeader lang={lang} dictionary={dictionary} showBackButton />
      <ServiceWorkerOnboarding dictionary={dictionary} />
    </MainLayout>
  );
}
