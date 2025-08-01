
'use client';

import { useLocation } from '@/hooks/use-location';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Building, Map } from 'lucide-react';

export function ModeSwitcher() {
  const { displayMode, setUserMode, loading } = useLocation();

  if (loading) {
    return null;
  }

  const handleCheckedChange = (checked: boolean) => {
    setUserMode(checked ? 'tourist' : 'local');
  };

  return (
    <div className="flex items-center space-x-2">
      <Label htmlFor="mode-switch" className="flex items-center gap-1 text-sm">
        <Building className="w-4 h-4" />
        Local
      </Label>
      <Switch
        id="mode-switch"
        checked={displayMode === 'tourist'}
        onCheckedChange={handleCheckedChange}
      />
      <Label htmlFor="mode-switch" className="flex items-center gap-1 text-sm">
        <Map className="w-4 h-4" />
        Turista
      </Label>
    </div>
  );
}
