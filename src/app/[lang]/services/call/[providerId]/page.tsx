
import { AppHeader } from "@/components/AppHeader";
import { MainLayout } from "@/components/MainLayout";
import { VideoCall } from "@/components/VideoCall";
import { getDictionary } from "@/lib/get-dictionary";
import { Locale } from "@/i18n-config";

export default async function ServiceCallPage({ params: { lang, providerId } }: { params: { lang: Locale, providerId: string }}) {
  const dictionary = await getDictionary(lang);
  
  // In a real app, you'd get provider details here based on providerId
  const providerDetails = {
    name: "Encanador Veloz",
    avatar: "https://i.pravatar.cc/150?u=encanador-veloz"
  }

  return (
    <MainLayout lang={lang} dictionary={dictionary}>
      <AppHeader lang={lang} dictionary={dictionary} showBackButton />
      <VideoCall participant={providerDetails} dictionary={dictionary} />
    </MainLayout>
  );
}
