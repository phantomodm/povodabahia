
'use client';

import { Sun, Cloud, CloudRain, Wind } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from './ui/card';
import { useLocation } from '@/hooks/use-location';

// This is a static component for now. In a real app, you would fetch weather data
// from an API based on the user's location (latitude/longitude).

export function WeatherCard() {
    const { city } = useLocation();

    return (
        <Card>
            <CardHeader>
                <CardTitle className="text-lg">Tempo em {city}</CardTitle>
                <CardDescription>Previsão para hoje</CardDescription>
            </CardHeader>
            <CardContent className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                    <Sun className="w-12 h-12 text-yellow-500" />
                    <div>
                        <p className="text-4xl font-bold">29°C</p>
                        <p className="text-muted-foreground">Ensolarado</p>
                    </div>
                </div>
                <div className="text-right text-sm text-muted-foreground">
                    <p>Sensação: 32°C</p>
                    <p>Umidade: 75%</p>
                    <div className="flex items-center gap-1 justify-end">
                       <Wind className="w-4 h-4" />
                       <span>12 km/h</span>
                    </div>
                </div>
            </CardContent>
        </Card>
    )
}
