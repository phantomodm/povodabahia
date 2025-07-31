
'use client';

import { useEffect, useState, useTransition } from 'react';
import { useLocation } from '@/hooks/use-location';
import { getThingsToDo } from '@/app/actions/tourism';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from './ui/card';
import { Skeleton } from './ui/skeleton';
import { Button } from './ui/button';
import { Star, MapPin, Compass, AlertCircle, ExternalLink } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from './ui/alert';

type Place = {
    name: string;
    address: string;
    rating: number;
    type: string;
    googleMapsUrl: string; // Changed from mapsUrl
}

const ThingsToDoSkeleton = () => (
    <div className="space-y-4">
        {[...Array(3)].map((_, i) => (
            <Card key={i}>
                <CardHeader>
                    <Skeleton className="h-6 w-3/4" />
                    <Skeleton className="h-4 w-1/2" />
                </CardHeader>
                <CardFooter>
                    <Skeleton className="h-10 w-24" />
                </CardFooter>
            </Card>
        ))}
    </div>
);

export function ThingsToDo() {
    const { city, loading: locationLoading } = useLocation();
    const [places, setPlaces] = useState<Place[]>([]);
    const [error, setError] = useState<string | null>(null);
    const [isPending, startTransition] = useTransition();

    useEffect(() => {
        if (!city || locationLoading) return;

        const cacheKey = `things_to_do_${city.toLowerCase().replace(/\s/g, '_')}`;
        
        const cachedData = localStorage.getItem(cacheKey);
        if (cachedData) {
            setPlaces(JSON.parse(cachedData));
            return;
        }

        startTransition(async () => {
            setError(null);
            const result = await getThingsToDo(city);
            if (result.error) {
                setError(result.error);
            } else if (result.data) {
                setPlaces(result.data);
                localStorage.setItem(cacheKey, JSON.stringify(result.data));
            }
        });
    }, [city, locationLoading]);


    if (locationLoading || isPending) {
        return <ThingsToDoSkeleton />;
    }
    
    if (error) {
         return (
            <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertTitle>Could Not Fetch Suggestions</AlertTitle>
                <AlertDescription>{error}</AlertDescription>
            </Alert>
        )
    }

    return (
        <section>
            <h2 className="text-2xl font-headline mb-4 flex items-center gap-2">
                <Compass className="w-6 h-6 text-primary" />
                Suggestions in {city}
            </h2>
            <div className="space-y-4">
                {places.map((place) => (
                    <Card key={place.name}>
                        <CardHeader>
                            <CardTitle>{place.name}</CardTitle>
                            <CardDescription className="capitalize flex items-center gap-4 pt-1">
                                <span>{place.type}</span>
                                <span className="flex items-center gap-1">
                                    <Star className="w-4 h-4 text-yellow-500"/> {place.rating}
                                </span>
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                           <p className="text-sm text-muted-foreground flex items-center gap-2">
                                <MapPin className="w-4 h-4" />
                                {place.address}
                           </p>
                        </CardContent>
                        <CardFooter>
                            <a href={place.googleMapsUrl} target="_blank" rel="noopener noreferrer">
                                <Button>
                                    <ExternalLink className="mr-2 h-4 w-4"/>
                                    Directions
                                </Button>
                            </a>
                        </CardFooter>
                    </Card>
                ))}
            </div>
        </section>
    );
}
