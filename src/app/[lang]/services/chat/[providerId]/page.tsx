
'use client';

import { AppHeader } from "@/components/AppHeader";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { getDictionary } from "@/lib/get-dictionary";
import { Locale } from "@/i18n-config";
import { Send, Video } from "lucide-react";
import Link from "next/link";
import { useFeatureFlag } from "@/hooks/use-feature-flag";

function ServiceChatClient({ dictionary, lang, providerId }: { dictionary: Awaited<ReturnType<typeof getDictionary>>, lang: Locale, providerId: string }) {
  const videoChatEnabled = useFeatureFlag("services_video_chat_enabled");
  
  const t = dictionary.services;
  
  const providerDetails = {
    id: providerId,
    name: "Encanador Veloz",
    avatar: "https://i.pravatar.cc/150?u=encanador-veloz"
  }

  const messages = [
    { from: 'me', text: "Olá, estou com um vazamento na minha pia." },
    { from: 'other', text: "Olá! Claro, posso ajudar. Você consegue me mostrar o problema por vídeo?" },
  ];

  return (
    <div className="flex flex-col h-screen">
      <AppHeader lang={lang} dictionary={dictionary} showBackButton />
      
      <div className="p-4 border-b flex items-center gap-3 sticky top-[73px] bg-background z-10">
        <Avatar>
            <AvatarImage src={providerDetails.avatar} />
            <AvatarFallback>{providerDetails.name.charAt(0)}</AvatarFallback>
        </Avatar>
        <h2 className="text-xl font-bold">{providerDetails.name}</h2>
        {videoChatEnabled && (
            <Link href={`/${lang}/services/call/${providerId}`} className="ml-auto">
                <Button variant="outline" size="icon">
                    <Video className="h-5 w-5" />
                    <span className="sr-only">Iniciar Consulta Visual</span>
                </Button>
            </Link>
        )}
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
            <Input placeholder="Enviar uma mensagem..." className="h-12"/>
            <Button size="icon" className="h-12 w-12 bg-accent hover:bg-accent/90">
                <Send className="h-6 w-6"/>
            </Button>
        </div>
      </div>
    </div>
  );
}

// Server Component Wrapper
import { getDictionary } from "@/lib/get-dictionary";

export default async function ServiceChatPage({ params: { lang, providerId } }: { params: { lang: Locale, providerId: string }}) {
    const dictionary = await getDictionary(lang);
    return <ServiceChatClient dictionary={dictionary} lang={lang} providerId={providerId} />;
}
