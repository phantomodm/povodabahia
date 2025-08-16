
'use client';

import { useLocation } from '@/hooks/use-location';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Building, Map, ChevronDown } from 'lucide-react';

export function ModeSwitcher() {
  const { displayMode, setUserMode, loading } = useLocation();

  if (loading) {
    return null;
  }

  const modes = [
    { value: 'local', label: 'Local', icon: Building },
    { value: 'tourist', label: 'Turista', icon: Map },
  ];

  const currentMode = modes.find(m => m.value === displayMode) || modes[0];

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" className="text-nav-foreground hover:bg-nav/50 hover:text-nav-foreground">
          <currentMode.icon className="mr-2 h-5 w-5" />
          <span>{currentMode.label}</span>
          <ChevronDown className="ml-1 h-4 w-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        {modes.map(mode => (
          <DropdownMenuItem
            key={mode.value}
            onClick={() => setUserMode(mode.value as 'local' | 'tourist')}
          >
            <mode.icon className="mr-2 h-4 w-4" />
            <span>{mode.label}</span>
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
