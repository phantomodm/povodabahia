
'use client';

import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Star, Award, Phone, Globe, MapPin, GalleryHorizontal, StarHalf, StarOff, FileText, Clock, ExternalLink } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from "@/components/ui/carousel";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Separator } from "./ui/separator";

const StarRating = ({ rating, size = "md" }: { rating: number, size?: "sm" | "md" | "lg" }) => {
    const starClasses = {
        sm: "w-4 h-4",
        md: "w-5 h-5",
        lg: "w-6 h-6",
    }
    return (
        <div className="flex items-center gap-0.5">
            {[...Array(5)].map((_, i) => (
                <Star
                    key={i}
                    className={`
                        ${starClasses[size]}
                        ${i < Math.round(rating) ? 'text-yellow-500 fill-yellow-500' : 'text-muted-foreground'}
                    `}
                />
            ))}
        </div>
    );
};


export function PlaceDetails({ place }: { place: any }) {
    
    const isOpenNow = place.opening_hours?.open_now;

    return (
        <div>
            {place.photos && place.photos.length > 0 && (
                <Carousel className="w-full">
                    <CarouselContent>
                        {place.photos.map((photoUrl: string, index: number) => (
                        <CarouselItem key={index}>
                            <Image
                                src={photoUrl}
                                alt={`Foto de ${place.name}`}
                                width={1200}
                                height={600}
                                className="w-full h-60 object-cover"
                            />
                        </CarouselItem>
                        ))}
                    </CarouselContent>
                    <CarouselPrevious className="absolute left-4" />
                    <CarouselNext className="absolute right-4" />
                </Carousel>
            )}

            <div className="p-4 space-y-6">
                <Card className="p-4 -mt-20 relative z-10">
                    <h1 className="text-3xl font-headline text-primary mt-2">{place.name}</h1>
                    <div className="flex items-center text-muted-foreground text-sm gap-4 mt-1">
                        <div className="flex items-center gap-1">
                            <Star className="h-4 w-4 text-yellow-500" />
                            <span className="font-bold">{place.rating?.toFixed(1) || 0}</span>
                            <span>({place.user_ratings_total || 0} avaliações)</span>
                        </div>
                    </div>
                     {isOpenNow !== undefined && (
                        <Badge variant={isOpenNow ? 'default' : 'destructive'} className="mt-2 bg-green-600 hover:bg-green-700">
                             <Clock className="mr-2 h-4 w-4" />
                            {isOpenNow ? 'Aberto agora' : 'Fechado agora'}
                        </Badge>
                     )}
                </Card>

                 <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <a href={place.url} target="_blank" rel="noopener noreferrer" className="w-full">
                        <Button className="w-full h-12" variant="outline"><ExternalLink className="mr-2 h-5 w-5"/> Ver no Google Maps</Button>
                    </a>
                     <a href={`tel:${place.international_phone_number}`} className="w-full">
                        <Button className="w-full h-12 bg-accent hover:bg-accent/90"><Phone className="mr-2 h-5 w-5"/> Ligar</Button>
                    </a>
                </div>

                <Card>
                    <CardHeader>
                        <CardTitle>Informações</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4 text-muted-foreground">
                        <div className="flex items-start gap-3">
                            <MapPin className="w-5 h-5 mt-1 flex-shrink-0" />
                            <span>{place.formatted_address}</span>
                        </div>
                         {place.website && (
                            <div className="flex items-center gap-3">
                                <Globe className="w-5 h-5 flex-shrink-0" />
                                <a href={place.website} target="_blank" rel="noopener noreferrer" className="text-primary underline hover:text-primary/80">
                                    Website
                                </a>
                            </div>
                        )}
                        {place.opening_hours?.weekday_text && (
                            <div className="flex items-start gap-3">
                                <Clock className="w-5 h-5 mt-1 flex-shrink-0" />
                                <ul className="text-sm">
                                    {place.opening_hours.weekday_text.map((text: string) => <li key={text}>{text}</li>)}
                                </ul>
                            </div>
                        )}
                    </CardContent>
                </Card>
                

                {place.reviews && place.reviews.length > 0 && (
                    <div>
                        <h2 className="text-xl font-headline mb-4">Avaliações do Google</h2>
                        <div className="space-y-4">
                        {place.reviews.map((review: any, index: number) => (
                            <Card key={index} className="p-4">
                                <div className="flex items-center gap-3 mb-2">
                                    <Avatar>
                                        <AvatarImage src={review.profile_photo_url} alt={review.author_name} />
                                        <AvatarFallback>{review.author_name.charAt(0)}</AvatarFallback>
                                    </Avatar>
                                    <div>
                                        <p className="font-bold">{review.author_name}</p>
                                        <p className="text-xs text-muted-foreground">{review.relative_time_description}</p>
                                    </div>
                                    <div className="ml-auto">
                                        <StarRating rating={review.rating} size="sm" />
                                    </div>
                                </div>
                                <p className="text-sm text-muted-foreground">{review.text}</p>
                            </Card>
                        ))}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
