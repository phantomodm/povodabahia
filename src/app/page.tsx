import Image from "next/image";
import { MainLayout } from "@/components/MainLayout";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { CircleUserRound, SlidersHorizontal, Search, ArrowRight } from "lucide-react";

const services = [
  { name: "Restaurantes", hint: "restaurant food" },
  { name: "Praias", hint: "beach tropical" },
  { name: "Passeios", hint: "tourist landscape" },
  { name: "Artesanato", hint: "crafts market" },
];

const forumPosts = [
  {
    title: "Melhor moqueca de Salvador?",
    author: "Carla P.",
    replies: 12,
  },
  {
    title: "Dicas para o Carnaval 2025",
    author: "Jorge M.",
    replies: 45,
  },
];

const newsItems = [
  {
    title: "Festival de Verão anuncia novas atrações",
    image: "https://placehold.co/600x400",
    hint: "music festival",
    category: "Cultura",
  },
  {
    title: "Novas ciclovias na orla",
    image: "https://placehold.co/600x400",
    hint: "bicycle path",
    category: "Cidade",
  },
];

export default function Home() {
  return (
    <MainLayout>
      <header className="p-4 flex justify-between items-center">
        <h1 className="text-2xl font-headline text-primary">Povo da Bahia</h1>
        <Button variant="ghost" size="icon">
          <CircleUserRound className="h-6 w-6" />
        </Button>
      </header>
      <div className="p-4 space-y-8">
        <div className="text-center">
          <h2 className="text-4xl font-headline">Olá, bem-vindo(a)!</h2>
          <p className="text-muted-foreground mt-2">O que você procura hoje em <span className="font-bold text-primary">Salvador</span>?</p>
        </div>

        <div className="flex items-center gap-2">
          <div className="relative flex-grow">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
            <Input placeholder="Buscar serviços, produtos, notícias..." className="pl-10 h-12 text-base" />
          </div>
          <Button variant="outline" size="icon" className="h-12 w-12 flex-shrink-0">
            <SlidersHorizontal className="h-5 w-5" />
          </Button>
        </div>
        
        <section>
          <h3 className="text-xl font-headline mb-4">Serviços Populares</h3>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {services.map((service) => (
              <Card key={service.name} className="overflow-hidden text-center hover:shadow-lg transition-shadow duration-300 cursor-pointer">
                <CardContent className="p-0">
                  <Image src={`https://placehold.co/200x150`} alt={service.name} width={200} height={150} className="w-full object-cover" data-ai-hint={service.hint} />
                </CardContent>
                <CardFooter className="p-2 justify-center">
                  <p className="font-bold text-sm">{service.name}</p>
                </CardFooter>
              </Card>
            ))}
          </div>
        </section>

        <section>
           <h3 className="text-xl font-headline mb-4">Últimas do Fórum</h3>
           <div className="space-y-4">
            {forumPosts.map(post => (
              <Card key={post.title} className="hover:bg-secondary/50 transition-colors">
                <CardContent className="p-4 flex justify-between items-center">
                  <div>
                    <p className="font-bold">{post.title}</p>
                    <p className="text-sm text-muted-foreground">por {post.author}</p>
                  </div>
                  <Badge variant="secondary">{post.replies} respostas</Badge>
                </CardContent>
              </Card>
            ))}
           </div>
        </section>

        <section>
          <h3 className="text-xl font-headline mb-4">Notícias Locais</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {newsItems.map(item => (
              <Card key={item.title} className="overflow-hidden group hover:shadow-lg transition-shadow duration-300">
                <CardHeader className="p-0 relative">
                  <Image src={item.image} alt={item.title} width={600} height={400} className="w-full h-40 object-cover" data-ai-hint={item.hint}/>
                  <Badge className="absolute top-2 right-2 bg-primary/80 backdrop-blur-sm">{item.category}</Badge>
                </CardHeader>
                <CardContent className="p-4">
                   <p className="font-bold">{item.title}</p>
                </CardContent>
                <CardFooter className="p-4 pt-0">
                  <Button variant="link" className="p-0 h-auto text-primary">
                    Ler mais <ArrowRight className="ml-2 h-4 w-4" />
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
