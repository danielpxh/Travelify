"use client";

import { useEffect, useState } from "react";
import { Coffee, MapPin, Moon, Sparkles, Sun, Sunrise } from "lucide-react";
import { Spinner } from "@/components/Spinner";

export interface TimelineStop {
  id: string;
  name: string;
  kind: "see" | "eat" | "do";
  meal?: string | null;
}

export interface TimelineDay {
  day_number: number;
  dateLabel: string | null;
  stops: TimelineStop[];
}

const KIND_STYLE = {
  see: { icon: MapPin, label: "See", dot: "bg-rose-500", text: "text-rose-600" },
  eat: { icon: Sun, label: "Eat", dot: "bg-amber-500", text: "text-amber-600" },
  do: { icon: Sparkles, label: "Do", dot: "bg-teal-500", text: "text-teal-600" },
} as const;

const MEAL_ICON: Record<string, { icon: typeof Sun; label: string }> = {
  breakfast: { icon: Sunrise, label: "Breakfast" },
  lunch: { icon: Sun, label: "Lunch" },
  snack: { icon: Coffee, label: "Snack" },
  dinner: { icon: Moon, label: "Dinner" },
};

// Loads one photo for a day from the server (Unsplash), with a gradient fallback.
// status: "loading" while fetching, "ready" with a url, or "none" for the gradient fallback.
function useDayPhoto(query: string) {
  const [state, setState] = useState<{ status: "loading" | "ready" | "none"; url: string | null }>({
    status: "loading",
    url: null,
  });

  useEffect(() => {
    let active = true;
    setState({ status: "loading", url: null });
    fetch(`/api/trip-image?q=${encodeURIComponent(query)}`)
      .then((res) => res.json())
      .then((data) => {
        if (!active) return;
        setState(data.url ? { status: "ready", url: data.url } : { status: "none", url: null });
      })
      .catch(() => {
        if (active) setState({ status: "none", url: null });
      });
    return () => {
      active = false;
    };
  }, [query]);

  return state;
}

function DayNode({ day, destination }: { day: TimelineDay; destination: string }) {
  const firstSee = day.stops.find((s) => s.kind === "see") ?? day.stops[0];
  const photo = useDayPhoto(
    firstSee ? `${firstSee.name} ${destination} Malaysia` : `${destination} Malaysia`
  );

  return (
    <article className="overflow-hidden rounded-2xl border bg-card shadow-sm transition hover:shadow-md">
      <div className="relative h-44 w-full overflow-hidden brand-gradient">
        {photo.status === "loading" && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/20 text-white">
            <Spinner label="Finding a photo…" />
          </div>
        )}
        {photo.url && (
          // Plain img: the URL comes from Unsplash at runtime, so no image domain config is needed.
          // eslint-disable-next-line @next/next/no-img-element
          <img src={photo.url} alt={firstSee?.name ?? `Day ${day.day_number}`} className="h-full w-full object-cover" />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
        <div className="absolute bottom-3 left-4 text-white">
          <p className="text-xs uppercase tracking-widest text-white/80">Day {day.day_number}</p>
          <p className="text-lg font-bold">{day.dateLabel ?? `Day ${day.day_number}`}</p>
        </div>
      </div>

      <ol className="space-y-3 p-5">
        {day.stops.map((stop) => {
          const style = KIND_STYLE[stop.kind];
          const meal = stop.kind === "eat" && stop.meal ? MEAL_ICON[stop.meal] : undefined;
          const Icon = meal?.icon ?? style.icon;
          return (
            <li key={stop.id} className="flex items-start gap-3">
              <span className={`mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full ${style.dot}`} />
              <div className="min-w-0">
                <p className={`flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide ${style.text}`}>
                  <Icon className="h-3.5 w-3.5" />
                  {meal?.label ?? style.label}
                </p>
                <p className="font-medium leading-snug">{stop.name}</p>
              </div>
            </li>
          );
        })}
      </ol>
    </article>
  );
}

// A vertical timeline: a line down the left, one photo card per day.
export function TripTimeline({ destination, days }: { destination: string; days: TimelineDay[] }) {
  return (
    <div className="relative space-y-8 pl-8">
      <div className="absolute bottom-0 left-3 top-2 w-0.5 bg-gradient-to-b from-orange-400 via-pink-500 to-purple-600" />
      {days.map((day) => (
        <div key={day.day_number} className="relative">
          <span className="absolute -left-8 top-6 flex h-7 w-7 items-center justify-center rounded-full brand-gradient text-xs font-bold text-white shadow ring-4 ring-background">
            {day.day_number}
          </span>
          <DayNode day={day} destination={destination} />
        </div>
      ))}
    </div>
  );
}
