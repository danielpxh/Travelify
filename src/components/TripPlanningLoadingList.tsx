"use client";

import { useEffect, useState } from "react";
import { Check, Loader2 } from "lucide-react";

// The steps Travelify goes through while it builds a trip. Each one is shown
// in turn, so the wait feels like progress rather than a spinner.
const STEPS = [
  "Reading your dates and budget",
  "Finding stops along your route",
  "Picking hawker stalls and cafés",
  "Checking what's open that day",
  "Estimating costs in ringgit",
  "Putting it all into day-by-day plans",
];

const STEP_MS = 1800;

export function TripPlanningLoadingList() {
  const [done, setDone] = useState(0);

  useEffect(() => {
    // Advance through the steps, then hold on the last one until the trip is ready.
    const timer = setInterval(() => {
      setDone((d) => (d < STEPS.length - 1 ? d + 1 : d));
    }, STEP_MS);
    return () => clearInterval(timer);
  }, []);

  const progress = Math.round(((done + 0.5) / STEPS.length) * 100);

  return (
    <div className="space-y-6">
      {/* Route line with a plane that moves along it as steps finish. */}
      <div className="relative h-10">
        <div className="absolute inset-x-0 top-1/2 h-1 -translate-y-1/2 rounded-full bg-muted" />
        <div
          className="absolute top-1/2 h-1 -translate-y-1/2 rounded-full brand-gradient transition-all duration-700 ease-out"
          style={{ width: `${progress}%` }}
        />
        <div
          className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 text-2xl transition-all duration-700 ease-out"
          style={{ left: `${progress}%` }}
          aria-hidden
        >
          ✈️
        </div>
      </div>

      <ol className="space-y-3">
        {STEPS.map((label, index) => {
          const isDone = index < done;
          const isCurrent = index === done;
          return (
            <li
              key={label}
              className={`flex items-center gap-3 text-sm transition-opacity duration-500 ${
                index > done ? "opacity-40" : "opacity-100"
              }`}
            >
              <span
                className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full ${
                  isDone
                    ? "bg-emerald-500 text-white"
                    : isCurrent
                      ? "bg-primary/15 text-primary"
                      : "bg-muted text-muted-foreground"
                }`}
              >
                {isDone ? (
                  <Check className="h-3.5 w-3.5" />
                ) : isCurrent ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <span className="h-1.5 w-1.5 rounded-full bg-current" />
                )}
              </span>
              <span className={isCurrent ? "font-semibold" : ""}>{label}</span>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
