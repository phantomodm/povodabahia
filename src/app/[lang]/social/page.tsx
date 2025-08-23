

'use client';

import { MainLayout } from "@/components/MainLayout";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Heart, MessageCircle, Share2, Image as ImageIcon, Video, Send, Trash2, LoaderCircle, PenSquare, Smile, X } from "lucide-react";
import Image from "next/image";
import { AppHeader } from "@/components/AppHeader";
import { Locale } from "@/i18n-config";
import { getDictionary } from "@/lib/get-dictionary";
import { getPosts, createPost, deletePost, createComment, likePost } from "@/app/actions/social";
import { formatDistanceToNow } from 'date-fns';
import { enUS, ptBR, es, de, fr, it, ja } from 'date-fns/locale';
import { useAuth } from "@/hooks/use-auth";
import { useEffect, useState, useTransition, useRef, useCallback } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { useParams } from "next/navigation";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { useLocation } from "@/hooks/use-location";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { sanitizeAndLinkify } from "@/lib/sanitize";
import { useIntersectionObserver } from '@/hooks/use-intersection-observer';
import type { DocumentSnapshot } from 'firebase-admin/firestore';


const localeMap: Record<string, any> = {
  en: enUS,
  pt: ptBR,
  es: es,
  de: de,
  fr: fr,
  it: it,
  ja: ja,
};

const EMOJIS = ['😊', '😂', '❤️', '🙏', '👍', '🎉', '🤔', '😢', '🔥', '✨', '🌴', '☀️'];


function CommentForm({ postId }: { postId: string }) {
    const { profile } = useAuth();
    return (
        <form action={createComment} className="flex items-start gap-2 pt-4">
            <Avatar className="h-8 w-8">
                <AvatarImage src={profile?.photos?.[0]} alt="Seu avatar" />
                <AvatarFallback>{profile?.name?.charAt(0) || 'U'}</AvatarFallback>
            </Avatar>
            <Textarea
                name="commentContent"
                placeholder="Adicione um comentário..."
                className="flex-grow bg-muted border-none"
                rows={1}
                required
                aria-label="Escreva um comentário"
            />
            <input type="hidden" name="postId" value={postId} />
            <Button type="submit" size="icon" className="h-9 w-9 bg-accent hover:bg-accent/90" aria-label="Publicar comentário">
                <Send className="h-4 w-4" />
            </Button>
        </form>
    )
}

function CreatePostDialog() {
    const { user } = useAuth();
    const { geohash } = useLocation();
    const [isPending, startTransition] = useTransition();
    const [dialogOpen, setDialogOpen] = useState(false);
    const [content, setContent] = useState("");
    const [imagePreview, setImagePreview] = useState<string | null>(null);
    const [imageFile, setImageFile] = useState<File | null>(null);
    const contentRef = useRef<HTMLTextAreaElement>(null);
    const imageInputRef = useRef<HTMLInputElement>(null);


    const handleSubmit = async (formData: FormData) => {
        if (imageFile) {
            formData.append('image', imageFile);
        }
        
        startTransition(async () => {
            const result = await createPost(formData);
            if (result.error) {
                // handle error
            } else {
                setContent("");
                setImagePreview(null);
                setImageFile(null);
            }
            setDialogOpen(false);
        });
    }

    const handleEmojiClick = (emoji: string) => {
        setContent(prev => prev + emoji);
        contentRef.current?.focus();
    }
    
    const handleImageSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (file) {
            setImageFile(file);
            const reader = new FileReader();
            reader.onloadend = () => {
                setImagePreview(reader.result as string);
            };
            reader.readAsDataURL(file);
        }
    };

    return (
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogTrigger asChild>
          <Button className="fixed bottom-20 right-4 h-16 w-16 rounded-full shadow-lg z-40 bg-primary hover:bg-primary/90">
              <PenSquare className="h-8 w-8" />
              <span className="sr-only">Criar Post</span>
          </Button>
        </DialogTrigger>
        <DialogContent>
            <DialogHeader>
                <DialogTitle>Criar Nova Postagem</DialogTitle>
                <DialogDescription>Compartilhe o que está acontecendo com a comunidade.</DialogDescription>
            </DialogHeader>
             <form action={handleSubmit}>
              <input type="hidden" name="geohash" value={geohash?.substring(0, 4)} />
              <div className="py-4 space-y-4">
                <Textarea 
                    ref={contentRef}
                    name="content"
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                    placeholder="No que você está pensando, Bahia?" 
                    className="flex-grow bg-background border-input min-h-[120px]" 
                    required
                    aria-label="Crie uma nova postagem"
                />
                 {imagePreview && (
                    <div className="relative">
                        <Image src={imagePreview} alt="Pré-visualização da imagem" width={500} height={300} className="rounded-md object-cover max-h-60 w-full" />
                        <Button variant="destructive" size="icon" className="absolute top-2 right-2 h-6 w-6" onClick={() => {setImagePreview(null); setImageFile(null)}}>
                            <X className="h-4 w-4" />
                        </Button>
                    </div>
                )}
                 <div className="flex justify-between items-center">
                    <div className="flex gap-1 text-muted-foreground">
                         <Button type="button" variant="ghost" size="icon" onClick={() => imageInputRef.current?.click()}>
                            <ImageIcon className="w-6 h-6" />
                            <span className="sr-only">Adicionar imagem</span>
                        </Button>
                        <Button type="button" variant="ghost" size="icon" disabled>
                            <Video className="w-6 h-6" />
                             <span className="sr-only">Adicionar vídeo</span>
                        </Button>
                        <div className="hidden md:block">
                            <Popover>
                                <PopoverTrigger asChild>
                                    <Button type="button" variant="ghost" size="icon">
                                        <Smile className="w-6 h-6" />
                                        <span className="sr-only">Adicionar emoji</span>
                                    </Button>
                                </PopoverTrigger>
                                <PopoverContent className="w-auto">
                                    <div className="grid grid-cols-6 gap-1">
                                        {EMOJIS.map(emoji => (
                                            <button key={emoji} type="button" onClick={() => handleEmojiClick(emoji)} className="p-2 rounded-md hover:bg-muted text-xl">
                                                {emoji}
                                            </button>
                                        ))}
                                    </div>
                                </PopoverContent>
                            </Popover>
                        </div>
                    </div>
                     <Button type="submit" className="bg-accent hover:bg-accent/90" disabled={isPending}>
                      {isPending ? <LoaderCircle className="animate-spin" /> : <Send className="mr-2 h-4 w-4"/>}
                      Postar
                    </Button>
                </div>
                <div className="space-y-2">
                    <Label htmlFor="videoPrompt">Gerar um vídeo com IA (opcional)</Label>
                    <Input id="videoPrompt" name="videoPrompt" placeholder="Ex: Uma capivara surfando na Barra"/>
                    <p className="text-xs text-muted-foreground">Descreva uma cena e a IA irá gerar um vídeo curto para sua postagem.</p>
                </div>
                <input type="file" ref={imageInputRef} onChange={handleImageSelect} accept="image/*" className="hidden" />
              </div>
            </form>
        </DialogContent>
      </Dialog>
    )
}

export default function SocialPage() {
  const params = useParams<{ lang: Locale }>();
  const lang = params ? params.lang : 'pt';
  const [dictionary, setDictionary] = useState<any>(null);
  const [posts, setPosts] = useState<any[]>([]);
  const [lastDoc, setLastDoc] = useState<DocumentSnapshot | null>(null);
  const [hasMore, setHasMore] = useState(true);
  const [loadingInitial, setLoadingInitial] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const { user, loading: authLoading } = useAuth();
  const { city, geohash, loading: locationLoading } = useLocation();

  const loadMorePosts = useCallback(async () => {
    if (!hasMore || loadingMore) return;
    setLoadingMore(true);
    const { posts: newPosts, lastDoc: newLastDoc } = await getPosts(geohash?.substring(0, 4), 10, lastDoc as DocumentSnapshot);
    setPosts(prev => [...prev, ...newPosts]);
    setLastDoc(newLastDoc);
    setHasMore(newPosts.length > 0);
    setLoadingMore(false);
  }, [hasMore, loadingMore, geohash, lastDoc]);

  const { ref } = useIntersectionObserver({
      onIntersect: loadMorePosts,
      threshold: 0.1,
  });

  useEffect(() => {
    const fetchData = async () => {
        if(locationLoading) return;
        setLoadingInitial(true);
        const [dict, initialPostData] = await Promise.all([
            getDictionary(lang),
            getPosts(geohash?.substring(0, 4))
        ]);
        setDictionary(dict);
        setPosts(initialPostData.posts);
        setLastDoc(initialPostData.lastDoc);
        setHasMore(initialPostData.posts.length > 0);
        setLoadingInitial(false);
    }
    fetchData();
  }, [lang, locationLoading, geohash]);

  const isLoading = loadingInitial || authLoading || locationLoading || !dictionary;

  if (isLoading) {
    return (
        <div className="flex flex-col min-h-screen bg-background">
            <header className="p-4 border-b">
                <Skeleton className="h-10 w-full" />
            </header>
            <main className="flex-1 p-4 space-y-4 max-w-2xl mx-auto">
                <Skeleton className="h-40 w-full" />
                <Skeleton className="h-48 w-full" />
                <Skeleton className="h-48 w-full" />
            </main>
             <footer className="fixed bottom-0 left-0 right-0 border-t">
                <Skeleton className="h-16 w-full" />
            </footer>
        </div>
    );
  }

  return (
    <MainLayout lang={lang} dictionary={dictionary}>
      <AppHeader lang={lang} dictionary={dictionary} />
      <div className="p-4 space-y-4 max-w-2xl mx-auto">

        <CreatePostDialog />

        <div className="space-y-4">
          {posts.length > 0 ? (
            posts.map((post) => {
              const postDate = new Date(post.createdAt);
              const timeAgo = formatDistanceToNow(postDate, { addSuffix: true, locale: localeMap[lang] || ptBR });
              
              return (
                <Card key={post.id} className="overflow-hidden">
                  <Collapsible>
                      <CardHeader className="p-4">
                        <div className="flex items-start gap-3">
                          <Avatar>
                            <AvatarImage src={post.authorAvatar} alt={`Avatar de ${post.authorName}`} />
                            <AvatarFallback>{post.authorName.charAt(0)}</AvatarFallback>
                          </Avatar>
                          <div className="flex-grow">
                            <p className="font-bold">{post.authorName}</p>
                            <p className="text-sm text-muted-foreground">{post.authorHandle} · {timeAgo}</p>
                          </div>
                          {user?.uid === post.authorId && (
                             <form action={deletePost.bind(null, post.id)}>
                                  <Button variant="ghost" size="icon" type="submit" className="text-muted-foreground hover:text-red-500" aria-label="Deletar postagem">
                                      <Trash2 className="w-4 h-4" />
                                  </Button>
                              </form>
                          )}
                        </div>
                      </CardHeader>
                      <CardContent className="p-4 pt-0">
                        <p className="whitespace-pre-wrap" dangerouslySetInnerHTML={{ __html: post.content }}></p>
                         {post.imageUrl && (
                          <div className="mt-4 rounded-lg overflow-hidden border">
                            <Image
                              src={post.imageUrl}
                              alt="Conteúdo da postagem"
                              width={800}
                              height={600}
                              className="w-full h-auto object-cover"
                            />
                          </div>
                        )}
                        {post.videoUrl && (
                          <div className="mt-4 rounded-lg overflow-hidden border">
                            <video
                              src={post.videoUrl}
                              className="w-full h-auto"
                              controls
                              playsInline
                            />
                          </div>
                        )}
                      </CardContent>
                      <CardFooter className="p-4 flex justify-between text-muted-foreground border-t">
                          <form action={likePost.bind(null, post.id)}>
                              <Button type="submit" variant="ghost" className="flex items-center gap-2 hover:text-red-500" aria-label={`Curtir postagem, ${post.likes} curtidas`}>
                                  <Heart className="w-5 h-5"/> {post.likes}
                              </Button>
                          </form>
                          <CollapsibleTrigger asChild>
                              <Button variant="ghost" className="flex items-center gap-2 hover:text-primary" aria-label={`Comentar na postagem, ${post.comments.length} comentários`}>
                                  <MessageCircle className="w-5 h-5"/> {post.comments.length}
                              </Button>
                          </CollapsibleTrigger>
                          <TooltipProvider>
                              <Tooltip>
                                  <TooltipTrigger asChild>
                                      <Button variant="ghost" className="flex items-center gap-2 hover:text-accent" disabled>
                                        <Share2 className="w-5 h-5"/> Compartilhar
                                      </Button>
                                  </TooltipTrigger>
                                  <TooltipContent>
                                      <p>Em breve!</p>
                                  </TooltipContent>
                              </Tooltip>
                          </TooltipProvider>
                      </CardFooter>
                      
                      <CollapsibleContent>
                          <div className="bg-muted/50 p-4">
                               {post.comments && post.comments.length > 0 && (
                                  <div className="space-y-4">
                                      {post.comments.map((comment: any) => (
                                          <div key={comment.id} className="flex items-start gap-3">
                                              <Avatar className="h-8 w-8">
                                                  <AvatarImage src={comment.authorAvatar} alt={`Avatar de ${comment.authorName}`} />
                                                  <AvatarFallback>{comment.authorName.charAt(0)}</AvatarFallback>
                                              </Avatar>
                                              <div className="bg-background rounded-lg p-3 flex-grow">
                                                  <p className="font-bold text-sm">{comment.authorName}</p>
                                                  <p className="text-sm" dangerouslySetInnerHTML={{ __html: comment.content }}></p>
                                              </div>
                                          </div>
                                      ))}
                                  </div>
                               )}
                              {user && <CommentForm postId={post.id} />}
                          </div>
                      </CollapsibleContent>
                  </Collapsible>
                </Card>
              )
            })
          ) : (
            <div className="text-center py-16 text-muted-foreground flex flex-col items-center gap-4">
                <MessageCircle className="w-16 h-16" />
                <p className="font-bold text-xl">Nenhuma postagem encontrada</p>
                <p>Parece que não há postagens nesta área. Seja o primeiro a compartilhar algo!</p>
            </div>
          )}
        </div>

        {hasMore && (
            <div ref={ref} className="flex justify-center items-center py-6">
                <LoaderCircle className="w-8 h-8 animate-spin text-muted-foreground" />
            </div>
        )}

      </div>
    </MainLayout>
  );
}
