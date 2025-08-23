
import { MainLayout } from "@/components/MainLayout";
import { AppHeader } from "@/components/AppHeader";
import { Locale } from "@/i18n-config";
import { getDictionary } from "@/lib/get-dictionary";
import { getPlaceDetails } from "@/app/actions/tourism";
import { PlaceDetails } from "@/components/PlaceDetails";
import { db } from "@/lib/firebase-admin";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight } from "lucide-react";


async function getRelatedReports(placeName: string) {
    if (!placeName) return [];
    try {
        // This is a simple text search. For a production app, a more robust search
        // solution like Algolia or a dedicated search index would be better.
        const snapshot = await db.collection('reports')
            .where('title', '>=', placeName)
            .where('title', '<=', placeName + '\uf8ff')
            .limit(3)
            .get();

        if (snapshot.empty) return [];
        
        return snapshot.docs.map(doc => {
            const data = doc.data();
            return {
                id: doc.id,
                title: data.title,
                imageUrl: data.imageUrl,
                category: data.category,
            }
        });
    } catch (error) {
        console.error("Error fetching related reports:", error);
        return [];
    }
}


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

  // Fetch related reports after getting the place name
  const relatedReports = await getRelatedReports(place.name);

  return (
    <MainLayout lang={lang} dictionary={dictionary}>
      <AppHeader lang={lang} dictionary={dictionary} showBackButton />
      <div className="max-w-4xl mx-auto">
        <PlaceDetails place={place} />
        
        {relatedReports.length > 0 && (
            <div className="p-4 mt-8">
                <h2 className="text-2xl font-headline mb-4">Notícias Relacionadas</h2>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {relatedReports.map((report) => (
                        <Link href={`/${lang}/journalism`} key={report.id} className="group">
                             <Card className="overflow-hidden hover:shadow-lg transition-shadow duration-300 h-full">
                                <CardHeader className="p-0">
                                    <Image
                                        src={report.imageUrl || 'https://placehold.co/600x400'}
                                        alt={report.title}
                                        width={600}
                                        height={400}
                                        className="w-full h-32 object-cover"
                                    />
                                </CardHeader>
                                <CardContent className="p-3">
                                    <p className="font-bold text-base leading-tight group-hover:text-primary transition-colors">{report.title}</p>
                                    <p className="text-xs text-muted-foreground mt-1">{report.category}</p>
                                </CardContent>
                            </Card>
                        </Link>
                    ))}
                </div>
            </div>
        )}

      </div>
    </MainLayout>
  );
}
