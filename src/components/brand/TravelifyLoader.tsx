"use client";

import { Logo } from "@/components/brand/Logo";

// Full-screen branded loader: the Travelify mark with a gradient ring around it.
export function TravelifyLoader({ label = "Loading Travelify…" }: { label?: string }) {
  return (
    <div
      role="status"
      className="fixed inset-0 z-[100] flex flex-col items-center justify-center gap-5 bg-background/90 backdrop-blur-sm"
    >
      <div className="relative flex h-28 w-28 items-center justify-center">
        <span className="absolute inset-0 animate-spin rounded-full border-4 border-transparent border-t-orange-500 border-r-rose-500 border-b-violet-600" />
        <Logo size={56} className="animate-pulse" />
      </div>
      <p className="bg-gradient-to-r from-orange-500 via-rose-500 to-violet-600 bg-clip-text text-sm font-semibold text-transparent">
        {label}
      </p>
    </div>
  );
}
