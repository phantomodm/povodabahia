
import { MainLayout } from "@/components/MainLayout";
import { AppHeader } from "@/components/AppHeader";
import { Locale } from "@/i18n-config";
import { getDictionary } from "@/lib/get-dictionary";
import { getPlaceDetails } from "@/app/actions/tourism";
import { PlaceDetails } from "@/components/PlaceDetails";


export default async function PlaceDetailPage({ params: { lang, placeId } }: { params: { lang: Locale, placeId: string }}) {
  const dictionary = await getDictionary(lang);
  const { data: place, error } = await getPlaceDetails(placeId);

  if (error) {
    return (
        <MainLayout lang={lang} dictionary={dictionary}>
            <AppHeader lang={lang} dictionary={dictionary} showBackButton />
            <div className="p-4 text-center">
                <p>Error: {error}</p>
            </div>
        </MainLayout>
    );
  }
  
  if (!place) {
     return (
        <MainLayout lang={lang} dictionary={dictionary}>
            <AppHeader lang={lang} dictionary={dictionary} showBackButton />
            <div className="p-4 text-center">
                <p>Local não encontrado.</p>
            </div>
        </MainLayout>
    );
  }

  return (
    <MainLayout lang={lang} dictionary={dictionary}>
      <AppHeader lang={lang} dictionary={dictionary} showBackButton />
      <PlaceDetails place={place} />
    </MainLayout>
  );
}

