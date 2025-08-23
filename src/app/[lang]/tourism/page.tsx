
import Image from "next/image";
import { MainLayout } from "@/components/MainLayout";
import { AppHeader } from "@/components/AppHeader";
import { Locale } from "@/i18n-config";
import { getDictionary } from "@/lib/get-dictionary";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Landmark, Newspaper, MessagesSquare, ArrowRight } from "lucide-react";
import { ThingsToDo } from "@/components/ThingsToDo";
import { useLocation } from "@/hooks/use-location";
import { WeatherCard } from "@/components/WeatherCard";
import { getReports } from "@/app/actions/reports";
import { getQuestions } from "@/app/actions/forum";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";

export default async function TourismPage({ params: { lang } }: { params: { lang: Locale }}) {
  const dictionary = await getDictionary(lang);
  const t = dictionary.tourism;

  // Fetch recent articles and questions
  const recentReports = await getReports();
  const recentQuestions = await getQuestions();

  return (
    <MainLayout lang={lang} dictionary={dictionary}>
      <AppHeader lang={lang} dictionary={dictionary} />
      <div className="p-4 space-y-8 max-w-7xl mx-auto">
        <header className="text-center">
            <Landmark className="w-16 h-16 mx-auto text-primary" />
            <h1 className="text-4xl font-headline mt-4">{t.title}</h1>
            <p className="text-muted-foreground mt-2">{t.description}</p>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-start">
            <div className="md:col-span-2 space-y-6">
                <ThingsToDo />
            </div>
            <aside className="md:col-span-1 space-y-6 sticky top-20">
                <WeatherCard />
                
                {recentReports.length > 0 && (
                    <Card>
                        <CardHeader>
                            <CardTitle className="text-xl flex items-center gap-2">
                               <Newspaper className="w-5 h-5" />
                               Últimas Notícias
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-3">
                            {recentReports.slice(0, 2).map((report: any) => (
                                <Link key={report.id} href={`/${lang}/journalism`} className="block group">
                                     <div className="space-y-1">
                                        <p className="font-semibold text-sm group-hover:text-primary transition-colors">{report.title}</p>
                                        <p className="text-xs text-muted-foreground">{report.category}</p>
                                     </div>
                                </Link>
                            ))}
                        </CardContent>
                    </Card>
                )}

                 {recentQuestions.length > 0 && (
                    <Card>
                        <CardHeader>
                            <CardTitle className="text-xl flex items-center gap-2">
                               <MessagesSquare className="w-5 h-5" />
                               Fórum da Comunidade
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-3">
                             {recentQuestions.slice(0, 2).map((q: any) => (
                                <Link key={q.id} href={`/${lang}/forum/${q.id}`} className="block group">
                                     <div className="space-y-1">
                                        <p className="font-semibold text-sm group-hover:text-primary transition-colors">{q.title}</p>
                                        <p className="text-xs text-muted-foreground">por {q.author} • {q.answers} respostas</p>
                                     </div>
                                </Link>
                            ))}
                        </CardContent>
                    </Card>
                )}

            </aside>
        </div>
      </div>
    </MainLayout>
  );
}
