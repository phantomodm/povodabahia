
'use client';

import Link from 'next/link';
import Image from 'next/image';
import { Card, CardHeader, CardContent, CardFooter } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { trackClick } from '@/app/actions/promotions';
import { ArrowRight, Zap } from 'lucide-react';
import { Locale } from '@/i18n-config';

export function SponsoredContent({ promotion, lang }: { promotion: any, lang: Locale }) {
  if (!promotion) return null;

  // Bind the promotion.id to the trackClick server action.
  // This is the correct way to pass arguments to a server action from a form.
  const trackClickAction = trackClick.bind(null, promotion.id);

  return (
    <form action={trackClickAction}>
      <Link href={`/${lang}/market/${promotion.productId}`} className="block h-full group" target="_blank" rel="noopener noreferrer" onClick={(e) => {
        // We submit the form programmatically on link click to track the event
        (e.currentTarget.closest('form') as HTMLFormElement).requestSubmit();
      }}>
        <Card className="overflow-hidden h-full flex flex-col hover:shadow-xl transition-shadow duration-300 border-2 border-yellow-500/50">
            <CardHeader className="p-0 relative h-48 bg-muted flex items-center justify-center">
                 {promotion.customImageUrl ? (
                    <Image
                        src={promotion.customImageUrl}
                        alt={promotion.productName}
                        width={600}
                        height={300}
                        className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                 ) : promotion.videoUrl ? (
                    <video
                        src={promotion.videoUrl}
                        className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                        autoPlay
                        loop
                        muted
                        playsInline
                    />
                ) : (
                    <Image
                        src={promotion.productImageUrl || "https://placehold.co/600x400"}
                        alt={promotion.productName}
                        width={600}
                        height={300}
                        className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                )}
                <Badge variant="destructive" className="absolute top-2 left-2 flex items-center gap-1">
                    <Zap className="w-3 h-3"/> Patrocinado
                </Badge>
            </CardHeader>
            <CardContent className="p-4 flex-grow">
                <p className="font-bold text-xl leading-tight truncate">{promotion.productName}</p>
                <p className="text-sm text-muted-foreground mt-1">{promotion.productSeller}</p>
            </CardContent>
             <CardFooter className="p-4 pt-0">
                <Button variant="link" className="p-0 h-auto text-primary">
                    Ver Produto <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
            </CardFooter>
        </Card>
      </Link>
    </form>
  );
}
