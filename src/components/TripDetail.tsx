"use client";

import { useMemo, useState } from "react";
import dynamic from "next/dynamic";
import { addDays, format } from "date-fns";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  CalendarDays,
  CalendarPlus,
  Check,
  Clipboard,
  Coins,
  Crown,
  Footprints,
  Info,
  MapPin,
  Navigation,
  PlaneLanding,
  PlaneTakeoff,
  Share2,
  Sparkles,
  User,
  Users,
  Utensils,
  Wallet,
} from "lucide-react";
import { QRCodeSVG } from "qrcode.react";
import { MapLoader } from "@/components/MapLoader";
import { buildDayIcs, buildTripIcs, dayRouteUrl, downloadFile } from "@/lib/dayExport";
import { TripTimeline } from "@/components/TripTimeline";

const Map = dynamic(() => import("@/components/Map"), {
  ssr: false,
  loading: () => <MapLoader label="Loading map…" />,
});

interface Point {
  id: string;
  name: string;
  description: string;
  latitude: number;
  longitude: number;
}

interface Item {
  id: string;
  name: string;
  description: string;
  latitude: number;
  longitude: number;
  meal?: string | null;
}

// Meals in the order they happen in a day.
const MEAL_ORDER = ["breakfast", "lunch", "snack", "dinner"];
const MEAL_LABEL: Record<string, string> = {
  breakfast: "Breakfast",
  lunch: "Lunch",
  snack: "Snack",
  dinner: "Dinner",
};
const byMeal = (items: Item[]) =>
  [...items].sort(
    (a, b) => MEAL_ORDER.indexOf(a.meal ?? "") - MEAL_ORDER.indexOf(b.meal ?? "")
  );

interface Day {
  id: string;
  day_number: number;
  places: Item[];
  restaurants: Item[];
  activities: Item[];
}

interface Trip {
  slug: string;
  name: string;
  type: "BUDGET" | "MODERATE" | "LUXURY";
  from_place: string;
  to_place: string;
  with?: string;
  budget: number;
  start_date?: string | null;
  dailyplan: Day[];
}

// One column per kind of stop, so each day reads at a glance.
const COLUMNS = [
  { key: "places", label: "See", icon: MapPin, tone: "text-rose-600 bg-rose-500/10" },
  { key: "restaurants", label: "Eat", icon: Utensils, tone: "text-amber-600 bg-amber-500/10" },
  { key: "activities", label: "Do", icon: Sparkles, tone: "text-teal-600 bg-teal-500/10" },
] as const;

// Turns "2026-12-20" into a local date (avoids the timezone shift from new Date("...")).
function parseStartDate(value?: string | null): Date | null {
  if (!value) return null;
  const [y, m, d] = value.split("-").map(Number);
  if (!y || !m || !d) return null;
  return new Date(y, m - 1, d);
}

// The real calendar date for a day, e.g. "Saturday, 20 Dec 2026".
function dateForDay(startDate: Date | null, dayNumber: number): string | null {
  if (!startDate) return null;
  return format(addDays(startDate, dayNumber - 1), "EEEE, d MMM yyyy");
}

// Straight-line distance between two coordinates, in kilometres.
function distanceKm(a: Item, b: Item): number {
  const R = 6371;
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(b.latitude - a.latitude);
  const dLon = toRad(b.longitude - a.longitude);
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(a.latitude)) * Math.cos(toRad(b.latitude)) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

// Rough travel summary for one day, in stop order (See, then Eat, then Do).
function dayRoute(day: Day) {
  const stops = [...day.places, ...day.restaurants, ...day.activities].filter(
    (s) => s.latitude || s.longitude
  );
  let km = 0;
  for (let i = 1; i < stops.length; i++) km += distanceKm(stops[i - 1], stops[i]);
  // City driving averages about 25 km/h; walking about 4.5 km/h.
  return {
    stops: stops.length,
    km,
    carMinutes: Math.round((km / 25) * 60),
    walkMinutes: Math.round((km / 4.5) * 60),
  };
}

function copyDayText(day: Day, dateLabel: string | null) {
  const section = (title: string, items: Item[]) =>
    items.length
      ? `${title}\n${items.map((i) => `- ${i.name}: ${i.description}`).join("\n")}`
      : "";
  return [
    `Day ${day.day_number}${dateLabel ? ` · ${dateLabel}` : ""}`,
    section("See", day.places),
    section("Eat", day.restaurants),
    section("Do", day.activities),
  ]
    .filter(Boolean)
    .join("\n\n");
}

function DayCard({
  day,
  dateLabel,
  date,
  tripName,
  onShowOnMap,
}: {
  day: Day;
  dateLabel: string | null;
  date: Date | null;
  tripName: string;
  onShowOnMap: (dayNumber: number) => void;
}) {
  const [copied, setCopied] = useState(false);
  const route = dayRoute(day);
  const mapsUrl = dayRouteUrl(day);

  const addToCalendar = () => {
    if (!date) return;
    downloadFile(
      `travelify-day-${day.day_number}.ics`,
      buildDayIcs({ tripName, day, date }),
      "text/calendar"
    );
  };

  const copy = () => {
    navigator.clipboard.writeText(copyDayText(day, dateLabel)).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  return (
    <section className="space-y-3">
      <div className="flex flex-wrap items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-full brand-gradient text-sm font-bold text-white shadow">
          {day.day_number}
        </div>
        <div>
          <h3 className="text-xl font-bold">Day {day.day_number}</h3>
          {dateLabel && <p className="text-sm text-muted-foreground">{dateLabel}</p>}
        </div>
        <div className="ml-auto flex gap-2">
          <Button variant="outline" size="sm" className="gap-2" onClick={copy}>
            {copied ? <Check className="h-4 w-4" /> : <Clipboard className="h-4 w-4" />}
            {copied ? "Copied" : "Copy Day Details"}
          </Button>
          <Button variant="outline" size="sm" className="gap-2" onClick={() => onShowOnMap(day.day_number)}>
            <MapPin className="h-4 w-4" /> Show On Map
          </Button>
          {mapsUrl && (
            <Button asChild variant="outline" size="sm" className="gap-2">
              <a href={mapsUrl} target="_blank" rel="noopener noreferrer">
                <Navigation className="h-4 w-4" /> Open Route
              </a>
            </Button>
          )}
          {date && (
            <Button variant="outline" size="sm" className="gap-2" onClick={addToCalendar}>
              <CalendarPlus className="h-4 w-4" /> Add to calendar
            </Button>
          )}
        </div>
      </div>

      {route.stops > 1 && (
        <p className="flex items-center gap-2 text-sm text-muted-foreground">
          <Footprints className="h-4 w-4" />
          About {route.km.toFixed(1)} km between stops · roughly {route.carMinutes} min by car or{" "}
          {route.walkMinutes} min walking (estimate)
        </p>
      )}

      <div className="grid gap-4 md:grid-cols-3">
        {COLUMNS.map((col) => {
          const items = day[col.key];
          if (items.length === 0) return null;
          const Icon = col.icon;
          return (
            <Card key={col.key} className="overflow-hidden">
              <CardContent className="space-y-4 p-5">
                <div className="flex items-center gap-2">
                  <span className={`flex h-8 w-8 items-center justify-center rounded-lg ${col.tone}`}>
                    <Icon className="h-4 w-4" />
                  </span>
                  <span className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
                    {col.label}
                  </span>
                </div>
                <ul className="space-y-4">
                  {(col.key === "restaurants" ? byMeal(items) : items).map((item) => (
                    <li key={item.id}>
                      {item.meal && MEAL_LABEL[item.meal] && (
                        <span className="mb-1 inline-block rounded-full bg-amber-500/10 px-2 py-0.5 text-xs font-semibold text-amber-700 dark:text-amber-300">
                          {MEAL_LABEL[item.meal]}
                        </span>
                      )}
                      <p className="font-semibold leading-snug">{item.name}</p>
                      <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                        {item.description}
                      </p>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </section>
  );
}

export function TripDetail({ trip }: { trip: Trip }) {
  const [isCopied, setIsCopied] = useState(false);
  const [selectedPoint, setSelectedPoint] = useState<Point | undefined>(undefined);
  const [tab, setTab] = useState("itinerary");
  const [mapDay, setMapDay] = useState<number | null>(null);
  const tripUrl = `https://travelify-ai.vercel.app/trip/${trip.slug}`;

  const startDate = useMemo(() => parseStartDate(trip.start_date), [trip.start_date]);

  const travellers = trip.with
    ? trip.with.charAt(0).toUpperCase() + trip.with.slice(1)
    : "Not specified";

  const typeLabel = trip.type.charAt(0).toUpperCase() + trip.type.slice(1).toLowerCase();
  const TypeIcon = trip.type === "BUDGET" ? Wallet : trip.type === "MODERATE" ? Coins : Crown;
  const WithIcon = trip.with?.toLowerCase() === "solo" ? User : Users;

  const copyToClipboard = () => {
    navigator.clipboard.writeText(tripUrl).then(() => {
      setIsCopied(true);
      setTimeout(() => setIsCopied(false), 2000);
    });
  };

  // Every stop with its day number, so the map can colour and filter by day.
  const getAllMapPoints = () =>
    trip.dailyplan.flatMap((day) =>
      [...day.places, ...day.restaurants, ...day.activities].map((stop) => ({
        ...stop,
        day: day.day_number,
      }))
    );

  const days = trip.dailyplan.length;
  // e.g. "20 Dec – 26 Dec 2026", or null when the trip has no start date.
  const dateRangeLabel = startDate
    ? `${format(startDate, "d MMM")} – ${format(addDays(startDate, days - 1), "d MMM yyyy")}`
    : null;

  return (
    <div className="mx-auto max-w-5xl space-y-8">
      {/* Hero */}
      <section className="relative overflow-hidden rounded-3xl brand-gradient p-6 text-white shadow-lg md:p-10">
        <div className="flex flex-col gap-6 md:flex-row md:items-start md:justify-between">
          <div className="space-y-4">
            <p className="text-sm font-medium uppercase tracking-widest text-white/80">
              Your Itinerary
            </p>
            <h1 className="text-3xl font-bold leading-tight md:text-5xl">{trip.name}</h1>
            {dateRangeLabel && (
              <p className="flex items-center gap-2 text-base font-medium text-white/90">
                <CalendarDays className="h-4 w-4" /> {dateRangeLabel}
              </p>
            )}
            <div className="flex flex-wrap items-center gap-2 text-sm md:text-base">
              <span className="flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1">
                <PlaneTakeoff className="h-4 w-4" /> {trip.from_place}
              </span>
              <span className="text-white/80">to</span>
              <span className="flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1">
                <PlaneLanding className="h-4 w-4" /> {trip.to_place}
              </span>
            </div>
          </div>

          <Dialog>
            <DialogTrigger asChild>
              <Button variant="secondary" className="gap-2 self-start">
                <Share2 className="h-4 w-4" /> Share
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-md">
              <DialogHeader>
                <DialogTitle>Share your itinerary with friends</DialogTitle>
              </DialogHeader>
              <div className="flex items-center space-x-2">
                <Input value={tripUrl} readOnly className="flex-1" />
                <Button onClick={copyToClipboard} size="sm">
                  {isCopied ? "Copied!" : "Copy"}
                </Button>
              </div>
              <div className="mt-4 flex justify-center">
                <QRCodeSVG value={tripUrl} size={200} />
              </div>
            </DialogContent>
          </Dialog>
        </div>

        {/* Key facts */}
        <div className="mt-8 grid grid-cols-2 gap-3 md:grid-cols-4">
          <Fact icon={<Sparkles className="h-4 w-4" />} label="Length" value={`${days} day${days === 1 ? "" : "s"}`} />
          <Fact icon={<WithIcon className="h-4 w-4" />} label="Travelling" value={travellers} />
          <Fact icon={<Coins className="h-4 w-4" />} label="Budget" value={`RM ${trip.budget}`} />
          <Fact icon={<TypeIcon className="h-4 w-4" />} label="Style" value={typeLabel} />
        </div>
      </section>

      <p className="flex items-start gap-2 rounded-xl border bg-muted/40 p-3 text-sm text-muted-foreground">
        <Info className="mt-0.5 h-4 w-4 shrink-0" />
        Prices are estimates in ringgit (RM) and can change. Check opening times and costs before you go.
      </p>

      <Tabs value={tab} onValueChange={setTab} className="space-y-6">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="itinerary">Itinerary</TabsTrigger>
          <TabsTrigger value="timeline">Timeline</TabsTrigger>
          <TabsTrigger value="map">Map</TabsTrigger>
        </TabsList>

        <TabsContent value="itinerary" className="space-y-10">
          {startDate && (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border bg-card p-4">
              <p className="text-sm text-muted-foreground">Put every day of this trip into your calendar.</p>
              <Button
                variant="outline"
                className="gap-2"
                onClick={() =>
                  downloadFile(
                    "travelify-trip.ics",
                    buildTripIcs({
                      tripName: trip.name,
                      days: trip.dailyplan.map((d) => ({ day: d, date: addDays(startDate, d.day_number - 1) })),
                    }),
                    "text/calendar"
                  )
                }
              >
                <CalendarPlus className="h-4 w-4" /> Add whole trip to calendar
              </Button>
            </div>
          )}
          {trip.dailyplan.map((day) => (
            <DayCard
              key={day.id}
              day={day}
              dateLabel={dateForDay(startDate, day.day_number)}
              date={startDate ? addDays(startDate, day.day_number - 1) : null}
              tripName={trip.name}
              onShowOnMap={(dayNumber) => {
                setMapDay(dayNumber);
                setTab("map");
              }}
            />
          ))}
        </TabsContent>

        <TabsContent value="timeline">
          <TripTimeline
            destination={trip.to_place}
            days={trip.dailyplan.map((day) => ({
              day_number: day.day_number,
              dateLabel: dateForDay(startDate, day.day_number),
              stops: [
                ...day.places.map((s) => ({ id: s.id, name: s.name, kind: "see" as const })),
                ...byMeal(day.restaurants).map((s) => ({ id: s.id, name: s.name, kind: "eat" as const, meal: s.meal })),
                ...day.activities.map((s) => ({ id: s.id, name: s.name, kind: "do" as const })),
              ],
            }))}
          />
        </TabsContent>

        <TabsContent value="map">
          <Card>
            <CardHeader>
              <CardTitle className="text-center">Trip Map</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-[560px]">
                <Map
                  points={getAllMapPoints()}
                  selectedPoint={selectedPoint}
                  selectedDay={mapDay}
                  onDayChange={setMapDay}
                />
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}

function Fact({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="rounded-2xl bg-white/15 p-3 backdrop-blur-sm">
      <div className="flex items-center gap-2 text-xs uppercase tracking-wide text-white/75">
        {icon} {label}
      </div>
      <p className="mt-1 text-lg font-semibold">{value}</p>
    </div>
  );
}
