
"use client";

import { useLocation } from "@/hooks/use-location";
import { Label } from "@/components/ui/label";
import { Input } from "./ui/input";

export function LocationSettings() {
  const { city, setLocation } = useLocation();

  return (
    <div className="space-y-2">
      <Label htmlFor="location-input">Localização (ex: Ilhéus, Bahia)</Label>
      <Input
        id="location-input"
        value={city}
        placeholder="Digite uma localização..."
        onChange={(e) => setLocation(e.target.value)}
      />
       <p className="text-xs text-muted-foreground">
        Esta localização será usada para dar contexto à IA ao gerar conteúdo.
      </p>
    </div>
  );
}
