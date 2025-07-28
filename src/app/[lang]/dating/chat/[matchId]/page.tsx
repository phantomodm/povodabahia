
import { AppHeader } from "@/components/AppHeader";
import { MainLayout } from "@/components/MainLayout";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { getDictionary } from "@/lib/get-dictionary";
import { Locale } from "@/i18n-config";
import { Send, Video } from "lucide-react";
import Link from "next/link";

export default async function DatingChatPage({ params: { lang, matchId } }: { params: { lang: Locale, matchId: string }}) {
  const dictionary = await getDictionary(lang);
  const t = dictionary.dating_chat;

  const matchDetails = {
    id: matchId,
    name: "Ana",
    avatar: "https://i.pravatar.cc/150?u=a042581f4e29026704d"
  }

  const messages = [
    { from: 'other', text: t.messages.m1 },
    { from: 'me', text: t.messages.m2 },
    { from: 'other', text: t.messages.m3 }
  ];

  return (
    <div className="flex flex-col h-screen">
      <AppHeader lang={lang} dictionary={dictionary} showBackButton />
      
      <div className="p-4 border-b flex items-center gap-3 sticky top-[73px] bg-background z-10">
        <Avatar>
            <AvatarImage src={matchDetails.avatar} />
            <AvatarFallback>{matchDetails.name.charAt(0)}</AvatarFallback>
        </Avatar>
        <h2 className="text-xl font-bold">{matchDetails.name}</h2>
        <Link href={`/${lang}/dating/call`} className="ml-auto">
            <Button variant="outline" size="icon">
                <Video className="h-5 w-5" />
                <span className="sr-only">{t.startCall}</span>
            </Button>
        </Link>
      </div>

      <div className="flex-1 p-4 space-y-4 overflow-y-auto">
        {messages.map((msg, index) => (
            <div key={index} className={`flex ${msg.from === 'me' ? 'justify-end' : 'justify-start'}`}>
                <div className={`rounded-lg px-4 py-2 max-w-xs ${msg.from === 'me' ? 'bg-primary text-primary-foreground' : 'bg-muted'}`}>
                    {msg.text}
                </div>
            </div>
        ))}
      </div>

      <div className="p-4 border-t bg-background sticky bottom-0">
        <div className="flex items-center gap-2">
            <Input placeholder={t.placeholder} className="h-12"/>
            <Button size="icon" className="h-12 w-12 bg-accent hover:bg-accent/90">
                <Send className="h-6 w-6"/>
            </Button>
        </div>
      </div>
    </div>
  );
}
