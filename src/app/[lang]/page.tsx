
import Image from "next/image";
import Link from "next/link";
import { MainLayout } from "@/components/MainLayout";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { SlidersHorizontal, Search, ArrowRight } from "lucide-react";
import { AppHeader } from "@/components/AppHeader";
import { getDictionary } from "@/lib/get-dictionary";
import { Locale } from "@/i18n-config";

const services = [
  { name: "restaurants", hint: "restaurant food", href: (lang: Locale) => `/${lang}/food` },
  { name: "services", hint: "plumber tools", href: (lang: Locale) => `/${lang}/services` },
  { name: "beaches", hint: "beach tropical" },
  { name: "crafts", hint: "crafts market", href: (lang: Locale) => `/${lang}/market` },
];

const forumPosts = [
  {
    title: "bestMoqueca",
    author: "Carla P.",
    replies: 12,
  },
  {
    title: "carnivalTips",
    author: "Jorge M.",
    replies: 45,
  },
];

const newsItems = [
  {
    title: "summerFestival",
    image: "https://placehold.co/600x400",
    hint: "music festival",
    category: "culture",
  },
  {
    title: "newBikeLanes",
    image: "https://placehold.co/600x400",
    hint: "bicycle path",
    category: "city",
  },
];

export default async function Home({
  params: { lang },
}: {
  params: { lang: Locale };
}) {
  const dictionary = await getDictionary(lang);
  const t = dictionary.home;

  return (
    <MainLayout lang={lang} dictionary={dictionary}>
      <AppHeader lang={lang} dictionary={dictionary} />
      <div className="p-4 space-y-8">
        <div className="text-center">
          <h2 className="text-4xl font-headline">{t.welcome}</h2>
          <p className="text-muted-foreground mt-2">{t.whatAreYouLookingFor} <span className="font-bold text-primary">Salvador</span>?</p>
        </div>

        <div className="flex items-center gap-2">
          <div className="relative flex-grow">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
            <Input placeholder={t.searchPlaceholder} className="pl-10 h-12 text-base" />
          </div>
          <Button variant="outline" size="icon" className="h-12 w-12 flex-shrink-0">
            <SlidersHorizontal className="h-5 w-5" />
          </Button>
        </div>
        
        <section>
          <h3 className="text-xl font-headline mb-4">{t.popularServices}</h3>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {services.map((service) => {
              const cardContent = (
                <Card key={service.name} className="overflow-hidden text-center hover:shadow-lg transition-shadow duration-300 cursor-pointer h-full flex flex-col">
                  <CardContent className="p-0">
                    <Image src={`https://placehold.co/200x150`} alt={t.services[service.name as keyof typeof t.services]} width={200} height={150} className="w-full object-cover" data-ai-hint={service.hint} />
                  </CardContent>
                  <CardFooter className="p-2 justify-center flex-grow flex items-center">
                    <p className="font-bold text-sm">{t.services[service.name as keyof typeof t.services]}</p>
                  </CardFooter>
                </Card>
              );

              if (service.href) {
                return <Link href={service.href(lang)} key={service.name} className="flex flex-col">{cardContent}</Link>
              }
              return cardContent;
            })}
          </div>
        </section>

        <section>
           <h3 className="text-xl font-headline mb-4">{t.latestFromForum}</h3>
           <div className="space-y-4">
            {forumPosts.map(post => (
              <Card key={post.title} className="hover:bg-secondary/50 transition-colors">
                <CardContent className="p-4 flex justify-between items-center">
                  <div>
                    <p className="font-bold">{t.forum[post.title as keyof typeof t.forum]}</p>
                    <p className="text-sm text-muted-foreground">{t.by} {post.author}</p>
                  </div>
                  <Badge variant="secondary">{post.replies} {t.replies}</Badge>
                </CardContent>
              </Card>
            ))}
           </div>
        </section>

        <section>
          <h3 className="text-xl font-headline mb-4">{t.localNews}</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {newsItems.map(item => (
              <Card key={item.title} className="overflow-hidden group hover:shadow-lg transition-shadow duration-300">
                <CardHeader className="p-0 relative">
                  <Image src={item.image} alt={t.news[item.title as keyof typeof t.news]} width={600} height={400} className="w-full h-40 object-cover" data-ai-hint={item.hint}/>
                  <Badge className="absolute top-2 right-2 bg-primary/80 backdrop-blur-sm">{t.categories[item.category as keyof typeof t.categories]}</Badge>
                </CardHeader>
                <CardContent className="p-4">
                   <p className="font-bold">{t.news[item.title as keyof typeof t.news]}</p>
                </CardContent>
                <CardFooter className="p-4 pt-0">
                  <Button variant="link" className="p-0 h-auto text-primary">
                    {t.readMore} <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                </CardFooter>
              </Card>
            ))}
          </div>
        </section>
      </div>
    </MainLayout>
  );
}
