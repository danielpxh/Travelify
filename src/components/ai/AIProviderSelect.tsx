"use client";

import React, { useEffect, useState } from "react";
import { Sparkles } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export interface ProviderInfo {
  id: string;
  label: string;
  configured: boolean;
}

interface AIProviderSelectProps {
  /** Currently selected provider id. */
  value: string;
  /** Called when the user picks a provider. */
  onChange: (providerId: string) => void;
  /** Optional extra class names for the trigger. */
  className?: string;
  /** Hide the small "AI model" label. */
  hideLabel?: boolean;
}

/**
 * A small dropdown that lets the user choose which AI backend powers a
 * request. It loads the available providers from /api/ai-providers and
 * auto-selects the default (Gemini unless overridden server-side).
 *
 * Only configured providers are selectable; unconfigured ones are shown
 * disabled so users understand why an option is unavailable.
 */
export function AIProviderSelect({
  value,
  onChange,
  className,
  hideLabel,
}: AIProviderSelectProps) {
  const [providers, setProviders] = useState<ProviderInfo[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await fetch("/api/ai-providers");
        const data = await res.json();
        if (!active) return;
        setProviders(data.providers ?? []);
        // If the parent hasn't set a value yet, adopt the server default.
        if (!value && data.defaultProvider) {
          onChange(data.defaultProvider);
        }
      } catch {
        // Fall back to Gemini-only if discovery fails.
        if (!active) return;
        setProviders([
          { id: "gemini", label: "Google Gemini", configured: true },
        ]);
        if (!value) onChange("gemini");
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="flex items-center gap-2">
      {!hideLabel && (
        <span className="flex items-center gap-1 text-sm text-muted-foreground">
          <Sparkles className="h-4 w-4" /> AI model
        </span>
      )}
      <Select value={value} onValueChange={onChange} disabled={loading}>
        <SelectTrigger className={className ?? "w-[180px]"}>
          <SelectValue placeholder={loading ? "Loading…" : "Choose AI"} />
        </SelectTrigger>
        <SelectContent>
          {providers.map((p) => (
            <SelectItem key={p.id} value={p.id} disabled={!p.configured}>
              {p.label}
              {!p.configured ? " (unavailable)" : ""}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
