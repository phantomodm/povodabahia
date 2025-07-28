import { MainLayout } from "@/components/MainLayout";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Heart, MessageCircle, Share2, Image as ImageIcon, Video, Link as LinkIcon, Send } from "lucide-react";
import Image from "next/image";
import { AppHeader } from "@/components/AppHeader";
import { Locale } from "@/i18n-config";
import { getDictionary } from "@/lib/get-dictionary";

const posts = [
  {
    author: "Maria S.",
    avatar: "https://i.pravatar.cc/150?u=a042581f4e29026704d",
    handle: "@maria.s",
    content: "Que dia lindo para um passeio no Pelourinho! O sol está brilhando e a energia é contagiante. ☀️ #Salvador #Bahia #Pelourinho",
    image: "https://placehold.co/600x400",
    hint: "pelourinho salvador",
    likes: 128,
    comments: 15,
  },
  {
    author: "João P.",
    avatar: "https://i.pravatar.cc/150?u=a042581f4e29026704e",
    handle: "@joaopaulo",
    content: "Acabei de provar a melhor moqueca da minha vida no restaurante Yemanjá. Recomendo a todos! 🍤 #Moqueca #ComidaBaiana",
    image: null,
    likes: 95,
    comments: 22,
  },
   {
    author: "Bloco Afro Ilê Aiyê",
    avatar: "https://i.pravatar.cc/150?u=a042581f4e29026704f",
    handle: "@ileaiye",
    content: "Nosso próximo ensaio será no dia 15 de agosto, no Curuzu. Esperamos todos vocês para uma noite de muita música e axé! #IleAiye #MusicaBaiana #Cultura",
    image: "https://placehold.co/600x400",
    hint: "brazilian carnival drummers",
    likes: 543,
    comments: 87,
  }
];

export default async function TimelinePage({ params: { lang } }: { params: { lang: Locale }}) {
  const dictionary = await getDictionary(lang);
  return (
    <MainLayout lang={lang} dictionary={dictionary}>
      <AppHeader lang={lang} dictionary={dictionary} />
      <div className="p-4 space-y-4 max-w-2xl mx-auto">
        <Card>
          <CardHeader className="p-4">
             <div className="flex items-center gap-4">
                <Avatar>
                  <AvatarImage src="https://i.pravatar.cc/150?u=a042581f4e29026704c" />
                  <AvatarFallback>EU</AvatarFallback>
                </Avatar>
                <Textarea placeholder="No que você está pensando, Bahia?" className="flex-grow bg-muted border-none" rows={1} />
             </div>
          </CardHeader>
          <CardFooter className="p-4 flex justify-between items-center">
            <div className="flex gap-4 text-muted-foreground">
              <button className="hover:text-primary transition-colors"><ImageIcon className="w-6 h-6" /></button>
              <button className="hover:text-primary transition-colors"><Video className="w-6 h-6" /></button>
              <button className="hover:text-primary transition-colors"><LinkIcon className="w-6 h-6" /></button>
            </div>
            <Button className="bg-accent hover:bg-accent/90">
              <Send className="mr-2 h-4 w-4"/>
              Postar
            </Button>
          </CardFooter>
        </Card>

        <div className="space-y-4">
          {posts.map((post, index) => (
            <Card key={index}>
              <CardHeader className="p-4">
                <div className="flex items-center gap-3">
                  <Avatar>
                    <AvatarImage src={post.avatar} />
                    <AvatarFallback>{post.author.charAt(0)}</AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="font-bold">{post.author}</p>
                    <p className="text-sm text-muted-foreground">{post.handle}</p>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="p-4 pt-0">
                <p className="whitespace-pre-wrap">{post.content}</p>
                {post.image && (
                   <div className="mt-4 rounded-lg overflow-hidden border">
                    <Image
                      src={post.image}
                      alt="Post image"
                      width={600}
                      height={400}
                      className="w-full h-auto object-cover"
                      data-ai-hint={post.hint}
                    />
                   </div>
                )}
              </CardContent>
              <CardFooter className="p-4 flex justify-between text-muted-foreground border-t">
                  <Button variant="ghost" className="flex items-center gap-2 hover:text-red-500">
                    <Heart className="w-5 h-5"/> {post.likes}
                  </Button>
                  <Button variant="ghost" className="flex items-center gap-2 hover:text-primary">
                    <MessageCircle className="w-5 h-5"/> {post.comments}
                  </Button>
                  <Button variant="ghost" className="flex items-center gap-2 hover:text-accent">
                    <Share2 className="w-5 h-5"/> Compartilhar
                  </Button>
              </CardFooter>
            </Card>
          ))}
        </div>
      </div>
    </MainLayout>
  );
}
