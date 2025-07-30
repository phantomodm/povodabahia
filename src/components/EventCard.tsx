
'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Calendar, MapPin, ArrowRight, Video } from "lucide-react";
import { generateCustomVideo } from '@/ai/flows/generate-custom-video';

type Event = {
  title: string;
  date: string;
  location: string;
  image: string;
  hint: string;
};

export function EventCard({ event }: { event: Event }) {
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const generateVideo = async () => {
      setIsLoading(true);
      setError(null);
      try {
        const result = await generateCustomVideo({ prompt: `${event.title}, ${event.hint}, cinematic brazilian style` });
        setVideoUrl(result.videoUrl);
      } catch (err) {
        console.error("Video generation failed for event:", event.title, err);
        setError("Could not load video.");
      } finally {
        setIsLoading(false);
      }
    };
    generateVideo();
  }, [event.title, event.hint]);

  return (
    <Card className="overflow-hidden group hover:shadow-xl transition-shadow duration-300 flex flex-col">
      <CardHeader className="p-0 h-48 bg-muted flex items-center justify-center">
        {isLoading && <Skeleton className="w-full h-full" />}
        {!isLoading && videoUrl && (
          <video
            src={videoUrl}
            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
            autoPlay
            loop
            muted
            playsInline
          />
        )}
        {!isLoading && !videoUrl && (
             <div className="text-center text-destructive p-4">
                <Video className="mx-auto h-8 w-8" />
                <p className="text-sm mt-2">{error || "Video not available"}</p>
            </div>
        )}
      </CardHeader>
      <CardContent className="p-4 flex-grow">
        <CardTitle className="font-headline text-2xl mb-2">{event.title}</CardTitle>
        <div className="flex items-center text-muted-foreground text-sm mb-1">
          <Calendar className="mr-2 h-4 w-4" />
          <span>{event.date}</span>
        </div>
        <div className="flex items-center text-muted-foreground text-sm">
          <MapPin className="mr-2 h-4 w-4" />
          <span>{event.location}</span>
        </div>
      </CardContent>
      <CardFooter className="p-4 bg-secondary/30">
        <Button className="w-full bg-accent hover:bg-accent/90 text-accent-foreground">
          Ver Detalhes
          <ArrowRight className="ml-2 h-4 w-4" />
        </Button>
      </CardFooter>
    </Card>
  );
}
