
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
import { useAuth } from "@/hooks/use-auth";
import { useState, useEffect, useRef, useTransition } from "react";
import { db } from "@/lib/firebase";
import { collection, query, orderBy, onSnapshot, Timestamp } from "firebase/firestore";
import { sendMessage } from "@/app/actions/chat";
import { Skeleton } from "@/components/ui/skeleton";
import { getUserProfile } from "@/app/actions/users";

type Message = {
    id: string;
    senderId: string;
    content: string;
    timestamp: Timestamp | null;
}

function getChatId(userId1: string, userId2: string): string {
  return [userId1, userId2].sort().join('_');
}


function ServiceChatClient({ dictionary, lang, providerId }: { dictionary: Awaited<ReturnType<typeof getDictionary>>, lang: Locale, providerId: string }) {
  const videoChatEnabled = useFeatureFlag("services_video_chat_enabled");
  const { user, loading: authLoading } = useAuth();
  
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState("");
  const [providerProfile, setProviderProfile] = useState<any>(null);
  const [loadingProfile, setLoadingProfile] = useState(true);
  const [isPending, startTransition] = useTransition();
  const messagesEndRef = useRef<HTMLDivElement>(null);
  
  const t = dictionary.services;
  
  useEffect(() => {
      const fetchProviderProfile = async () => {
          setLoadingProfile(true);
          const profile = await getUserProfile(providerId);
          setProviderProfile(profile);
          setLoadingProfile(false);
      }
      if(providerId) {
          fetchProviderProfile();
      }
  }, [providerId]);


  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(scrollToBottom, [messages]);


  useEffect(() => {
    if (!user) return;

    const chatId = getChatId(user.uid, providerId);
    const messagesQuery = query(
      collection(db, "service_chats", chatId, "messages"),
      orderBy("timestamp", "asc")
    );

    const unsubscribe = onSnapshot(messagesQuery, (querySnapshot) => {
        const fetchedMessages: Message[] = [];
        querySnapshot.forEach((doc) => {
            fetchedMessages.push({ id: doc.id, ...doc.data() } as Message);
        });
        setMessages(fetchedMessages);
    });

    return () => unsubscribe(); // Cleanup listener on unmount
  }, [user, providerId]);

  const handleSendMessage = (e: React.FormEvent) => {
      e.preventDefault();
      if (!newMessage.trim() || !user) return;
      
      const messageContent = newMessage;
      setNewMessage(""); // Optimistically clear input

      startTransition(async () => {
          await sendMessage(user.uid, providerId, messageContent, 'service');
          // No need to manually add to state, onSnapshot will handle it.
      });
  }
  
  if (authLoading || loadingProfile) {
      return (
        <div className="flex flex-col h-screen">
          <AppHeader lang={lang} dictionary={dictionary} showBackButton />
           <div className="p-4 border-b flex items-center gap-3 sticky top-[73px] bg-background z-10">
            <Skeleton className="h-10 w-10 rounded-full" />
            <div className="space-y-2">
                <Skeleton className="h-4 w-24" />
            </div>
          </div>
          <div className="flex-1 p-4 space-y-4">
            <Skeleton className="h-10 w-3/4" />
            <Skeleton className="h-10 w-1/2 ml-auto" />
             <Skeleton className="h-12 w-3/5" />
          </div>
          <Skeleton className="h-[68px] w-full" />
        </div>
      )
  }

  if (!user) {
      return (
          <div className="flex flex-col h-screen items-center justify-center">
                <p>Por favor, faça login para conversar.</p>
                <Link href={`/${lang}/login`} className="mt-4">
                    <Button>Login</Button>
                </Link>
          </div>
      )
  }


  return (
    <div className="flex flex-col h-screen">
      <AppHeader lang={lang} dictionary={dictionary} showBackButton />
      
      <div className="p-4 border-b flex items-center gap-3 sticky top-[73px] bg-background z-10">
        <Avatar>
            <AvatarImage src={providerProfile?.avatar} />
            <AvatarFallback>{providerProfile?.name?.charAt(0)}</AvatarFallback>
        </Avatar>
        <h2 className="text-xl font-bold">{providerProfile?.name}</h2>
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
            <div key={msg.id || index} className={`flex ${msg.senderId === user.uid ? 'justify-end' : 'justify-start'}`}>
                <div className={`rounded-lg px-4 py-2 max-w-xs lg:max-w-md ${msg.senderId === user.uid ? 'bg-primary text-primary-foreground' : 'bg-muted'}`}>
                    {msg.content}
                </div>
            </div>
        ))}
         <div ref={messagesEndRef} />
      </div>

      <form onSubmit={handleSendMessage} className="p-4 border-t bg-background sticky bottom-0">
        <div className="flex items-center gap-2">
            <Input 
              placeholder="Enviar uma mensagem..." 
              className="h-12"
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              disabled={isPending}
            />
            <Button type="submit" size="icon" className="h-12 w-12 bg-accent hover:bg-accent/90" disabled={isPending || !newMessage.trim()}>
                <Send className="h-6 w-6"/>
            </Button>
        </div>
      </form>
    </div>
  );
}

// Server Component Wrapper
import { getDictionary } from "@/lib/get-dictionary";

export default async function ServiceChatPage({ params: { lang, providerId } }: { params: { lang: Locale, providerId: string }}) {
    const dictionary = await getDictionary(lang);
    return <ServiceChatClient dictionary={dictionary} lang={lang} providerId={providerId} />;
}
