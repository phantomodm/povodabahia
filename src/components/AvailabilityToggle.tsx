
"use client";

import { useState, useTransition, useEffect } from 'react';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { useAuth } from '@/hooks/use-auth';
import { updateImmediateAvailabilityStatus } from '@/app/actions/sellers';
import { getUserProfile } from '@/app/actions/users';
import { useToast } from '@/hooks/use-toast';
import { Skeleton } from './ui/skeleton';

export function AvailabilityToggle() {
    const { user } = useAuth();
    const [isAvailable, setIsAvailable] = useState(false);
    const [loading, setLoading] = useState(true);
    const [isPending, startTransition] = useTransition();
    const { toast } = useToast();

    useEffect(() => {
        if (user) {
            setLoading(true);
            getUserProfile(user.uid).then(profile => {
                setIsAvailable(profile?.isAvailableForImmediateJobs || false);
                setLoading(false);
            });
        } else {
            setLoading(false);
        }
    }, [user]);

    const handleToggle = (checked: boolean) => {
        setIsAvailable(checked);
        startTransition(async () => {
            const result = await updateImmediateAvailabilityStatus(checked);
            if (result.error) {
                toast({ title: 'Erro ao atualizar status', description: result.error, variant: 'destructive' });
                // Revert state on error
                setIsAvailable(!checked);
            } else {
                toast({ title: `Você está ${checked ? 'online' : 'offline'}`, description: checked ? 'Você agora receberá pedidos imediatos.' : 'Você não receberá novos pedidos imediatos.' });
            }
        });
    }
    
    if (loading) {
        return <Skeleton className="h-10 w-full" />
    }

    if (!user) {
        return null; // Don't show if not logged in
    }

    return (
        <div className="p-2 bg-sidebar-accent rounded-md">
            <div className="flex items-center justify-between">
                <Label htmlFor="availability-toggle" className="font-bold text-sidebar-accent-foreground cursor-pointer group-data-[collapsible=icon]:hidden">
                    {isAvailable ? "Disponível para Jobs" : "Indisponível"}
                </Label>
                <Switch
                    id="availability-toggle"
                    checked={isAvailable}
                    onCheckedChange={handleToggle}
                    disabled={isPending}
                    aria-label="Alternar disponibilidade para trabalhos imediatos"
                />
            </div>
             <p className="text-xs text-sidebar-accent-foreground/70 mt-1 group-data-[collapsible=icon]:hidden">
                {isAvailable ? 'Recebendo pedidos imediatos.' : 'Pausado.'}
             </p>
        </div>
    );
}
