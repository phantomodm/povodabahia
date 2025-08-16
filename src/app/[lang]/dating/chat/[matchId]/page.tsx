
'use client';

import { AppHeader } from "@/components/AppHeader";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { getDictionary } from "@/lib/get-dictionary";
import { Locale } from "@/i18n-config";
import { Send, Video, AlertCircle } from "lucide-react";
import Link from "next/link";
import { useAuth } from "@/hooks/use-auth";
import { useState, useEffect, useRef, useTransition } from "react";
import { db } from "@/lib/firebase";
import { collection, query, orderBy, onSnapshot, Timestamp } from "firebase/firestore";
import { sendMessage } from "@/app/actions/chat";
import { Skeleton } from "@/components/ui/skeleton";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { useToast } from "@/components/ui/use-toast";
import { useFeatureFlag } from "@/hooks/use-feature-flag";
import { getUserProfile } from "@/app/actions/users";
import { sanitizeAndLinkify } from "@/lib/sanitize";

type Message = {
    id: string;
    senderId: string;
    content: string;
    timestamp: Timestamp | null;
}

function getDatingChatId(userId1: string, userId2: string): string {
  return [userId1, userId2].sort().join('_');
}

function DatingChatClient({ dictionary, lang, matchId }: { dictionary: Awaited<ReturnType<typeof getDictionary>>, lang: Locale, matchId: string }) {
  const { user, loading: authLoading } = useAuth();
  const { toast } = useToast();
  
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState("");
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [userProfile, setUserProfile] = useState<any>(null);
  const [matchProfile, setMatchProfile] = useState<any>(null);
  const [loadingProfiles, setLoadingProfiles] = useState(true);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  
  const datingFreeMessageLimit = useFeatureFlag("dating_free_message_limit");

  const t = dictionary.dating_chat;
  
  const sanitizedMatchId = sanitizeAndLinkify(matchId);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(scrollToBottom, [messages]);
  
  useEffect(() => {
    if (!user) return;
    setLoadingProfiles(true);
    const fetchProfiles = async () => {
        const [myProfile, otherProfile] = await Promise.all([
            getUserProfile(user.uid),
            getUserProfile(sanitizedMatchId)
        ]);
        setUserProfile(myProfile);
        setMatchProfile(otherProfile);
        setLoadingProfiles(false);
    }
    fetchProfiles();
  }, [user, sanitizedMatchId]);

  useEffect(() => {
    if (!user) return;

    const chatId = getDatingChatId(user.uid, sanitizedMatchId);
    const messagesQuery = query(
      collection(db, "dating_chats", chatId, "messages"),
      orderBy("timestamp", "asc")
    );

    const unsubscribe = onSnapshot(messagesQuery, (querySnapshot) => {
        const fetchedMessages: Message[] = [];
        querySnapshot.forEach((doc) => {
            fetchedMessages.push({ id: doc.id, ...doc.data() } as Message);
        });
        setMessages(fetchedMessages);
    }, (err) => {
        console.error("Error fetching messages:", err);
        setError("Não foi possível carregar as mensagens.");
    });

    return () => unsubscribe(); // Cleanup listener on unmount
  }, [user, sanitizedMatchId]);
  
  const isMessageLimitReached = 
    userProfile?.subscriptionTier !== 'premium' && 
    messages.filter(m => m.senderId === user?.uid).length >= (datingFreeMessageLimit as number || 5);


  const handleSendMessage = async (e: React.FormEvent) => {
      e.preventDefault();
      if (!newMessage.trim() || !user || isMessageLimitReached) return;
      
      const messageContent = newMessage;
      setNewMessage(""); // Optimistically clear input
      setError(null);

      startTransition(async () => {
          const result = await sendMessage(user.uid, sanitizedMatchId, messageContent, 'dating');
          if (result?.error) {
              setError(result.error);
              setNewMessage(messageContent); // Restore message on error
              toast({
                variant: 'destructive',
                title: 'Limite de Mensagens Atingido',
                description: result.error,
              })
          }
      });
  }
  
  if (authLoading || loadingProfiles) {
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
          <div className="flex flex-col h-screen items-center justify-center p-4 text-center">
                <h2 className="text-2xl font-bold mb-2">Login Necessário</h2>
                <p className="text-muted-foreground">Por favor, faça login para conversar com seus matches.</p>
                <Link href={`/${lang}/login`} className="mt-4">
                    <Button>Login</Button>
                </Link>
          </div>
      )
  }
  
  if (!matchProfile) {
      return (
          <div className="flex flex-col h-screen items-center justify-center p-4 text-center">
                <h2 className="text-2xl font-bold mb-2">Match não encontrado</h2>
                <p className="text-muted-foreground">Não foi possível encontrar o perfil deste usuário.</p>
          </div>
      )
  }

  return (
    <div className="flex flex-col h-screen">
      <AppHeader lang={lang} dictionary={dictionary} showBackButton />
      
      <div className="p-4 border-b flex items-center gap-3 sticky top-[73px] bg-background z-10">
        <Avatar>
            <AvatarImage src={matchProfile.photos?.[0]} alt={`Foto de ${matchProfile.name}`} />
            <AvatarFallback>{matchProfile.name?.charAt(0) || '?'}</AvatarFallback>
        </Avatar>
        <h2 className="text-xl font-bold">{matchProfile.name || 'Usuário'}</h2>
        <Link href={`/${lang}/dating/call`} className="ml-auto">
            <Button variant="outline" size="icon" aria-label={`Iniciar chamada de vídeo com ${matchProfile.name}`}>
                <Video className="h-5 w-5" />
                <span className="sr-only">{t.startCall}</span>
            </Button>
        </Link>
      </div>

      <div className="flex-1 p-4 space-y-4 overflow-y-auto">
        {messages.map((msg) => (
            <div key={msg.id} className={`flex ${msg.senderId === user.uid ? 'justify-end' : 'justify-start'}`}>
                <div className={`rounded-lg px-4 py-2 max-w-xs lg:max-w-md ${msg.senderId === user.uid ? 'bg-primary text-primary-foreground' : 'bg-muted'}`}>
                    <p dangerouslySetInnerHTML={{ __html: sanitizeAndLinkify(msg.content) }}></p>
                </div>
            </div>
        ))}
         <div ref={messagesEndRef} />
      </div>
      
      {isMessageLimitReached && (
         <div className="p-4">
            <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertTitle>Limite Atingido</AlertTitle>
                <AlertDescription>
                    Você atingiu o limite de mensagens para este chat.
                    <Link href={`/${lang}/dating`} className="font-bold underline ml-1">Fazer upgrade</Link>
                    {' '}para enviar mensagens ilimitadas.
                </AlertDescription>
            </Alert>
         </div>
      )}

      <form onSubmit={handleSendMessage} className="p-4 border-t bg-background sticky bottom-0">
        <div className="flex items-center gap-2">
            <Input 
              id="message-input"
              aria-label="Mensagem para enviar"
              placeholder={t.placeholder}
              className="h-12"
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              disabled={isPending || isMessageLimitReached}
            />
            <Button type="submit" size="icon" className="h-12 w-12 bg-accent hover:bg-accent/90" disabled={isPending || !newMessage.trim() || isMessageLimitReached} aria-label="Enviar mensagem">
                <Send className="h-6 w-6"/>
            </Button>
        </div>
      </form>
    </div>
  );
}

// Server Component Wrapper
import { getDictionary } from "@/lib/get-dictionary";

export default async function DatingChatPage({ params: { lang, matchId } }: { params: { lang: Locale, matchId: string }}) {
    const dictionary = await getDictionary(lang);
    return <DatingChatClient dictionary={dictionary} lang={lang} matchId={matchId} />;
}
