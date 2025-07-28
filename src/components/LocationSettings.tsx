
"use client";

import { useLocation } from "@/hooks/use-location";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";

export function LocationSettings() {
  const { radius, setRadius } = useLocation();

  return (
    <div className="space-y-4">
      <Label htmlFor="radius-slider">Raio de Serviço (km)</Label>
      <div className="flex items-center gap-4">
        <Slider
          id="radius-slider"
          value={[radius]}
          max={50}
          step={1}
          onValueChange={(value) => setRadius(value[0])}
        />
        <span className="font-mono text-lg w-12 text-center">{radius}km</span>
      </div>
    </div>
  );
}
