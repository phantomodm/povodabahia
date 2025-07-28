
import { AppHeader } from "@/components/AppHeader";
import { MainLayout } from "@/components/MainLayout";
import { getDictionary } from "@/lib/get-dictionary";
import { Locale } from "@/i18n-config";
import dynamic from 'next/dynamic';
import { Skeleton } from "@/components/ui/skeleton";

const VideoCall = dynamic(() => import('@/components/VideoCall').then(mod => mod.VideoCall), {
  loading: () => <Skeleton className="h-[calc(100vh-73px)] w-full" />,
});

export default async function DatingCallPage({ params: { lang } }: { params: { lang: Locale }}) {
  const dictionary = await getDictionary(lang);
  
  // In a real app, you'd get match details here
  const matchDetails = {
    name: "Ana",
    avatar: "https://i.pravatar.cc/150?u=a042581f4e29026704d"
  }

  return (
    <MainLayout lang={lang} dictionary={dictionary}>
      <AppHeader lang={lang} dictionary={dictionary} showBackButton />
      <VideoCall participant={matchDetails} dictionary={dictionary} />
    </MainLayout>
  );
}
