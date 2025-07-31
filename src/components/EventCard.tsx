
'use client';

import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Calendar, MapPin, ArrowRight } from "lucide-react";
import Image from "next/image";

type Event = {
  title: string;
  date: string;
  location: string;
  image: string;
  hint: string;
};

export function EventCard({ event }: { event: Event }) {
  return (
    <Card className="overflow-hidden group hover:shadow-xl transition-shadow duration-300 flex flex-col">
      <CardHeader className="p-0 h-48 bg-muted flex items-center justify-center">
        <Image
            src={event.image}
            alt={event.title}
            width={600}
            height={400}
            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
            data-ai-hint={event.hint}
        />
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
