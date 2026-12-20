"use client";

import { Loader2 } from "lucide-react";

// Shown while the map library and map tiles load, so the area is never blank.
export function MapLoader({ label = "Loading map…" }: { label?: string }) {
  return (
    <div className="flex h-full min-h-[420px] w-full flex-col items-center justify-center gap-3 rounded-xl bg-muted/40 text-sm text-muted-foreground">
      <Loader2 className="h-7 w-7 animate-spin text-primary" />
      {label}
    </div>
  );
}
