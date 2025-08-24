
"use client";

import Image from 'next/image';
import { Button } from './ui/button';
import { Card, CardHeader, CardContent, CardFooter } from './ui/card';
import { Badge } from './ui/badge';
import { Heart, X, Undo2, BrainCircuit, LoaderCircle, Star } from 'lucide-react';
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from './ui/carousel';
import { ScrollArea } from './ui/scroll-area';

type PsychologicalProfile = {
    lifeStage: string;
    communicationStyle: string;
    socialPreference: string;
    summary: string;
}

type UserProfile = {
  id: string;
  datingUsername?: string;
  name?: string;
  age?: number;
  photos?: string[];
  datingBio?: string;
  interests?: string[];
  psychologicalProfile?: PsychologicalProfile;
  score?: number;
  justification?: string;
}

type DatingCardProps = {
  user: UserProfile;
  onLike: (userId: string) => void;
  onDislike: (userId: string) => void;
  onRewind?: () => void;
  isRewindable?: boolean;
  isPending?: boolean;
}

export function DatingCard({ user, onLike, onDislike, onRewind, isRewindable = false, isPending = false }: DatingCardProps) {
  return (
    <div className="w-full h-full">
      <Card className="w-full h-full overflow-hidden flex flex-col relative rounded-2xl shadow-2xl">
        <CardHeader className="p-0 relative flex-1">
          <Carousel className="w-full h-full">
            <CarouselContent>
              {(user.photos && user.photos.length > 0) ? (
                user.photos.map((photo, index) => (
                  <CarouselItem key={index}>
                    <Image
                      src={photo}
                      alt={user.datingUsername || user.name || 'User photo'}
                      width={600}
                      height={800}
                      className="w-full h-full object-cover"
                      priority={index === 0}
                    />
                  </CarouselItem>
                ))
              ) : (
                <CarouselItem>
                  <div className="w-full h-full bg-muted flex items-center justify-center">
                    <p className="text-muted-foreground">No photos</p>
                  </div>
                </CarouselItem>
              )}
            </CarouselContent>
            <div className="absolute top-2 right-2 flex gap-1 w-[calc(100%-1rem)]">
                {(user.photos && user.photos.length > 1) &&
                    [...Array(user.photos.length)].map((_, i) => (
                         <div key={i} className="h-1 bg-black/30 rounded-full flex-1" />
                    ))
                }
            </div>
            {(user.photos && user.photos.length > 1) && (
              <>
                <CarouselPrevious className="absolute left-2 top-1/2 -translate-y-1/2" />
                <CarouselNext className="absolute right-2 top-1/2 -translate-y-1/2" />
              </>
            )}
          </Carousel>

          <div className="absolute bottom-0 left-0 w-full p-4 bg-gradient-to-t from-black/80 to-transparent text-white">
            <h2 className="text-3xl font-bold">{user.datingUsername || user.name}{user.age ? `, ${user.age}` : ''}</h2>
          </div>
        </CardHeader>
        <ScrollArea className="h-[25vh]">
            <CardContent className="p-4 bg-background space-y-4">
                {user.score && (
                    <Badge className="bg-primary/80 backdrop-blur-sm mt-1">
                        <Star className="w-3 h-3 mr-1.5 fill-white text-white"/>
                        Compatibilidade: {user.score}%
                    </Badge>
                )}
                {user.datingBio && <p className="mt-1 text-base">{user.datingBio}</p>}
            
                {user.interests && user.interests.length > 0 && (
                    <div className="flex flex-wrap gap-2">
                    {user.interests.map(interest => (
                        <Badge key={interest} variant="secondary">{interest}</Badge>
                    ))}
                    </div>
                )}
                {user.justification && (
                    <Card className="mt-4 bg-primary/10 border-primary/20">
                        <CardHeader className='p-3'>
                            <div className="flex items-center gap-2 text-primary">
                                <BrainCircuit className="w-5 h-5"/>
                                <h3 className="font-bold text-sm">Análise da IA</h3>
                            </div>
                        </CardHeader>
                        <CardContent className="p-3 pt-0 text-sm text-primary/80">
                        <p>"{user.justification}"</p>
                        </CardContent>
                    </Card>
                )}
            </CardContent>
        </ScrollArea>
         <CardFooter className="p-4 bg-background border-t">
            <div className="grid grid-cols-3 gap-4 w-full">
                <Button variant="outline" size="icon" className="w-16 h-16 rounded-full mx-auto" onClick={() => onDislike(user.id)} disabled={isPending} aria-label="dislike button">
                    {isPending ? <LoaderCircle className="animate-spin" /> : <X className="w-8 h-8 text-red-500"/>}
                </Button>
                 <Button variant="outline" size="icon" className="w-20 h-20 rounded-full mx-auto self-center bg-primary hover:bg-primary/90" onClick={() => onLike(user.id)} disabled={isPending} aria-label="like button">
                    {isPending ? <LoaderCircle className="animate-spin text-white" /> : <Heart className="w-10 h-10 text-white fill-white"/>}
                </Button>
                <Button variant="outline" size="icon" className="w-16 h-16 rounded-full mx-auto" disabled={!isRewindable || isPending || !onRewind} onClick={onRewind} aria-label="rewind button">
                     {isPending ? <LoaderCircle className="animate-spin" /> : <Undo2 className="w-8 h-8 text-yellow-500"/>}
                </Button>
           </div>
        </CardFooter>
      </Card>
    </div>
  );
}
