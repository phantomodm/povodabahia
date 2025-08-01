
'use client';

import { useLocation } from '@/hooks/use-location';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Building, Map } from 'lucide-react';
import { Tooltip, TooltipProvider, TooltipTrigger, TooltipContent } from './ui/tooltip';

export function ModeSwitcher() {
  const { displayMode, setUserMode, loading } = useLocation();

  if (loading) {
    return null;
  }

  const handleCheckedChange = (checked: boolean) => {
    setUserMode(checked ? 'tourist' : 'local');
  };

  return (
     <TooltipProvider>
      <div className="flex items-center space-x-2">
         <Tooltip>
            <TooltipTrigger asChild>
                <Label htmlFor="mode-switch" className="cursor-pointer">
                    <Building className="w-5 h-5" />
                </Label>
            </TooltipTrigger>
            <TooltipContent>
                <p>Modo Local</p>
            </TooltipContent>
        </Tooltip>
        <Switch
          id="mode-switch"
          checked={displayMode === 'tourist'}
          onCheckedChange={handleCheckedChange}
          aria-label="Alternar entre modo local e turista"
        />
        <Tooltip>
            <TooltipTrigger asChild>
                 <Label htmlFor="mode-switch" className="cursor-pointer">
                    <Map className="w-5 h-5" />
                </Label>
            </TooltipTrigger>
            <TooltipContent>
                <p>Modo Turista</p>
            </TooltipContent>
        </Tooltip>
      </div>
    </TooltipProvider>
  );
}
