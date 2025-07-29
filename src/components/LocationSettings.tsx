
"use client";

import { useLocation } from "@/hooks/use-location";
import { Label } from "@/components/ui/label";
import { Input } from "./ui/input";

export function LocationSettings() {
  const { location, setLocation } = useLocation();

  return (
    <div className="space-y-2">
      <Label htmlFor="location-input">Localização (ex: Pelourinho, Salvador)</Label>
      <Input
        id="location-input"
        value={location}
        placeholder="Digite uma localização..."
        onChange={(e) => setLocation(e.target.value)}
      />
       <p className="text-xs text-muted-foreground">
        Esta localização será usada para dar contexto à IA ao gerar conteúdo.
      </p>
    </div>
  );
}
