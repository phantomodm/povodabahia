
import { AppHeader } from "@/components/AppHeader";
import { MainLayout } from "@/components/MainLayout";
import { getDictionary } from "@/lib/get-dictionary";
import { Locale } from "@/i18n-config";
import dynamic from 'next/dynamic';
import { Skeleton } from "@/components/ui/skeleton";

const VideoCall = dynamic(() => import('@/components/VideoCall').then(mod => mod.VideoCall), {
  loading: () => <Skeleton className="h-[calc(100vh-73px)] w-full" />,
});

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
