
'use client';

import { MainLayout } from "@/components/MainLayout";
import { AppHeader } from "@/components/AppHeader";
import { Locale } from "@/i18n-config";
import { getDictionary } from "@/lib/get-dictionary";
import { getPromotions } from "@/app/actions/promotions";
import { getCommunityEvents } from "@/app/actions/community";
import { SponsoredContent } from "@/components/SponsoredContent";
import { useEffect, useState, Fragment, useMemo } from "react";
import { EventCard } from "@/components/EventCard";
import { Skeleton } from "@/components/ui/skeleton";
import { useLocation } from "@/hooks/use-location";
import { Card, CardContent } from "./ui/card";
import { Calendar as CalendarIcon, Users, X } from "lucide-react";
import { Calendar } from "./ui/calendar";
import { Button } from "./ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "./ui/popover";
import { cn } from "@/lib/utils";
import { format } from "date-fns";
import { ptBR } from 'date-fns/locale';

// A simple (and fragile) parser for Portuguese dates. A real app should use timestamps.
const parsePtDate = (dateString: string): Date | null => {
    const months: Record<string, number> = {
        'janeiro': 0, 'fevereiro': 1, 'março': 2, 'abril': 3, 'maio': 4, 'junho': 5,
        'julho': 6, 'agosto': 7, 'setembro': 8, 'outubro': 9, 'novembro': 10, 'dezembro': 11
    };
    const parts = dateString.replace(/,/g, '').split(' ');
    if (parts.length < 4) return null;
    const day = parseInt(parts[0], 10);
    const month = months[parts[2].toLowerCase()];
    const year = parseInt(parts[3], 10);

    if (!isNaN(day) && month !== undefined && !isNaN(year)) {
        return new Date(year, month, day);
    }
    return null;
}

export function CommunityPageClient({ dictionary, lang }: { dictionary: Awaited<ReturnType<typeof getDictionary>>, lang: Locale }) {
  const [promotions, setPromotions] = useState<any[]>([]);
  const [events, setEvents] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const { location, loading: locationLoading } = useLocation();
  const [selectedDate, setSelectedDate] = useState<Date | undefined>();

  useEffect(() => {
    async function fetchData() {
        if (locationLoading) return;
        setLoading(true);
        const [promos, eventData] = await Promise.all([
          getPromotions(location),
          getCommunityEvents()
        ]);
        setPromotions(promos);
        setEvents(eventData);
        setLoading(false);
    }
    fetchData();
  }, [lang, location, locationLoading]);
  
  const filteredEvents = useMemo(() => {
    if (!selectedDate) {
      return events;
    }
    return events.filter(event => {
        const eventDate = parsePtDate(event.date);
        if (!eventDate) return false;
        return eventDate.toDateString() === selectedDate.toDateString();
    });
  }, [selectedDate, events]);


  if (loading) {
    return (
       <MainLayout lang={lang} dictionary={dictionary!}>
        <AppHeader lang={lang} dictionary={dictionary!} />
        <div className="p-4 space-y-8">
            <Skeleton className="h-48 w-full" />
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <div className="md:col-span-1">
                 <Skeleton className="h-80 w-full" />
              </div>
              <div className="md:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-6">
                {[...Array(4)].map((_, i) => <Skeleton key={i} className="h-80 w-full" />)}
              </div>
            </div>
        </div>
      </MainLayout>
    )
  }

  return (
    <MainLayout lang={lang} dictionary={dictionary}>
      <AppHeader lang={lang} dictionary={dictionary} />
      <div className="p-4 space-y-8 max-w-7xl mx-auto">
        <header className="text-center py-8 px-4 bg-muted/50 rounded-lg">
          <Users className="w-20 h-20 mx-auto text-primary" />
          <h1 className="text-4xl md:text-5xl font-headline mt-4">Vida Comunitária</h1>
          <p className="text-muted-foreground mt-2 text-lg">Conecte-se, participe e celebre a cultura local. Encontre eventos, feiras e shows perto de você.</p>
        </header>

        {/* Mobile Date Picker */}
        <div className="md:hidden sticky top-[72px] bg-background/80 backdrop-blur-sm z-10 py-2">
           <Popover>
              <PopoverTrigger asChild>
                <Button
                  variant={"outline"}
                  className={cn(
                    "w-full justify-start text-left font-normal h-12 text-base",
                    !selectedDate && "text-muted-foreground"
                  )}
                >
                  <CalendarIcon className="mr-2 h-4 w-4" />
                  {selectedDate ? format(selectedDate, "PPP", { locale: ptBR }) : <span>Filtrar por data</span>}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0">
                <Calendar
                  mode="single"
                  selected={selectedDate}
                  onSelect={setSelectedDate}
                  initialFocus
                />
              </PopoverContent>
            </Popover>
            {selectedDate && (
              <Button variant="ghost" onClick={() => setSelectedDate(undefined)} className="w-full mt-2 text-destructive">
                <X className="mr-2 h-4 w-4" /> Limpar Filtro
              </Button>
            )}
        </div>


        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-start">
            <aside className="hidden md:block md:col-span-1 sticky top-24">
                 <Card>
                    <CardContent className="p-2">
                        <Calendar
                            mode="single"
                            selected={selectedDate}
                            onSelect={setSelectedDate}
                            className="rounded-md"
                        />
                    </CardContent>
                 </Card>
                 {selectedDate && (
                    <Button
                        variant="outline"
                        onClick={() => setSelectedDate(undefined)}
                        className="w-full mt-2"
                    >
                         <X className="mr-2 h-4 w-4" />
                        Limpar Filtro
                    </Button>
                 )}
            </aside>
            <main className="md:col-span-2 space-y-6">
                {filteredEvents.length > 0 ? (
                     <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {filteredEvents.map((event, index) => {
                           const adIndex = Math.floor(index / 4);
                           const shouldShowAd = index > 0 && index % 4 === 0 && promotions[adIndex];
                           return (
                             <Fragment key={event.id}>
                               {shouldShowAd && <SponsoredContent lang={lang} promotion={promotions[adIndex]} />}
                               <EventCard event={event} />
                             </Fragment>
                           )
                        })}
                     </div>
                ) : (
                    <div className="text-center py-16 text-muted-foreground border-2 border-dashed rounded-lg">
                        <CalendarIcon className="w-12 h-12 mx-auto" />
                        <p className="mt-4 font-semibold text-lg">Nenhum evento encontrado</p>
                        <p className="text-sm">
                            {selectedDate
                                ? `Não há eventos para a data selecionada. Tente outro dia.`
                                : `Não há eventos programados no momento.`
                            }
                        </p>
                    </div>
                )}
            </main>
        </div>
      </div>
    </MainLayout>
  );
}
