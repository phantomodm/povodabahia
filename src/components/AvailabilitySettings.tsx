
'use client';

import { useState, useTransition } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Label } from './ui/label';
import { Switch } from './ui/switch';
import { Input } from './ui/input';
import { Button } from './ui/button';
import { Calendar as CalendarIcon, Clock, Trash2, PlusCircle, LoaderCircle } from 'lucide-react';
import { updateProviderAvailability } from '@/app/actions/sellers';
import { useToast } from './ui/use-toast';
import { Popover, PopoverContent, PopoverTrigger } from './ui/popover';
import { Calendar } from './ui/calendar';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';

const initialWeeklyHours = [
  { day: 'Segunda-feira', startTime: '09:00', endTime: '18:00', enabled: true },
  { day: 'Terça-feira', startTime: '09:00', endTime: '18:00', enabled: true },
  { day: 'Quarta-feira', startTime: '09:00', endTime: '18:00', enabled: true },
  { day: 'Quinta-feira', startTime: '09:00', endTime: '18:00', enabled: true },
  { day: 'Sexta-feira', startTime: '09:00', endTime: '18:00', enabled: true },
  { day: 'Sábado', startTime: '10:00', endTime: '14:00', enabled: false },
  { day: 'Domingo', startTime: '10:00', endTime: '14:00', enabled: false },
];

export function AvailabilitySettings({ initialAvailability }: { initialAvailability?: any }) {
  const [weeklyHours, setWeeklyHours] = useState(initialAvailability?.hours || initialWeeklyHours);
  const [dateOverrides, setDateOverrides] = useState(initialAvailability?.dateOverrides || []);
  const [newOverrideDate, setNewOverrideDate] = useState<Date | undefined>(undefined);
  const [isPending, startTransition] = useTransition();
  const { toast } = useToast();

  const handleHourChange = (day: string, field: 'startTime' | 'endTime' | 'enabled', value: string | boolean) => {
    setWeeklyHours(
      weeklyHours.map((item: any) => (item.day === day ? { ...item, [field]: value } : item))
    );
  };
  
  const handleAddOverride = () => {
    if (newOverrideDate) {
        const dateString = format(newOverrideDate, 'yyyy-MM-dd');
        if (!dateOverrides.some((d: any) => d.date === dateString)) {
            setDateOverrides([...dateOverrides, { date: dateString, isUnavailable: true }]);
            setNewOverrideDate(undefined);
        } else {
            toast({ variant: 'destructive', title: 'Data já adicionada' });
        }
    }
  };

  const handleRemoveOverride = (dateToRemove: string) => {
    setDateOverrides(dateOverrides.filter((d: any) => d.date !== dateToRemove));
  }

  const handleSave = () => {
    startTransition(async () => {
        const result = await updateProviderAvailability({
            hours: weeklyHours,
            dateOverrides: dateOverrides
        });

        if (result.error) {
            toast({ variant: "destructive", title: "Erro ao salvar", description: result.error });
        } else {
            toast({ title: "Disponibilidade atualizada com sucesso!" });
        }
    });
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Gerenciar Disponibilidade</CardTitle>
        <CardDescription>
          Defina seu horário de trabalho padrão e adicione datas em que você não estará disponível.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div>
          <h3 className="font-semibold mb-4">Horário Semanal Padrão</h3>
          <div className="space-y-4">
            {weeklyHours.map((item: any) => (
              <div key={item.day} className="flex flex-col md:flex-row items-center gap-4 p-3 bg-muted/50 rounded-lg">
                <div className="flex items-center gap-2 w-full md:w-32">
                  <Switch
                    id={`switch-${item.day}`}
                    checked={item.enabled}
                    onCheckedChange={(checked) => handleHourChange(item.day, 'enabled', checked)}
                  />
                  <Label htmlFor={`switch-${item.day}`} className="font-medium">{item.day}</Label>
                </div>
                <div className="flex-grow flex items-center gap-2 w-full">
                   <Input
                    type="time"
                    value={item.startTime}
                    onChange={(e) => handleHourChange(item.day, 'startTime', e.target.value)}
                    disabled={!item.enabled}
                  />
                  <span className="text-muted-foreground">até</span>
                  <Input
                    type="time"
                    value={item.endTime}
                    onChange={(e) => handleHourChange(item.day, 'endTime', e.target.value)}
                    disabled={!item.enabled}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
        
        <div>
           <h3 className="font-semibold mb-2">Dias Indisponíveis</h3>
           <p className="text-sm text-muted-foreground mb-4">Adicione datas específicas em que você não trabalhará, como feriados ou férias.</p>
           <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                    {dateOverrides.map((override: any) => (
                        <div key={override.date} className="flex items-center justify-between p-2 bg-muted rounded-md">
                            <span className="font-medium">{format(new Date(override.date), "dd 'de' MMMM, yyyy", { locale: ptBR })}</span>
                             <Button variant="ghost" size="icon" onClick={() => handleRemoveOverride(override.date)}>
                                <Trash2 className="h-4 w-4 text-destructive" />
                            </Button>
                        </div>
                    ))}
                    {dateOverrides.length === 0 && <p className="text-sm text-center text-muted-foreground py-4">Nenhuma data bloqueada.</p>}
                </div>

                <div className="p-4 bg-muted/50 rounded-lg flex flex-col items-start gap-2">
                    <Label>Adicionar um dia indisponível:</Label>
                    <Popover>
                        <PopoverTrigger asChild>
                            <Button
                            variant={"outline"}
                            >
                            <CalendarIcon className="mr-2 h-4 w-4" />
                            {newOverrideDate ? format(newOverrideDate, "PPP", { locale: ptBR }) : <span>Escolha uma data</span>}
                            </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0">
                            <Calendar
                            mode="single"
                            selected={newOverrideDate}
                            onSelect={setNewOverrideDate}
                            initialFocus
                            />
                        </PopoverContent>
                    </Popover>
                    <Button onClick={handleAddOverride} size="sm">
                        <PlusCircle className="mr-2 h-4 w-4" />
                        Adicionar Data
                    </Button>
                </div>
           </div>
        </div>

        <div className="flex justify-end pt-4 border-t">
            <Button onClick={handleSave} disabled={isPending}>
                {isPending && <LoaderCircle className="mr-2 h-4 w-4 animate-spin" />}
                Salvar Disponibilidade
            </Button>
        </div>

      </CardContent>
    </Card>
  );
}
