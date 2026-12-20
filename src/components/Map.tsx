"use client";

import React, { useEffect, useMemo, useState } from "react";
import { MapContainer, TileLayer, Marker, Popup, Polyline } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import L from "leaflet";
import { MapLoader } from "@/components/MapLoader";

// Fix for default marker icon
L.Icon.Default.prototype.options.iconRetinaUrl =
  "/assets/images/marker-icon-2x.png";
L.Icon.Default.prototype.options.iconUrl = "/assets/images/marker-icon.png";
L.Icon.Default.prototype.options.shadowUrl = "/assets/images/marker-shadow.png";

export interface Point {
  latitude: number;
  longitude: number;
  name: string;
  description: string;
  placeId?: string; // Google Places ID if available
  day?: number; // which trip day this stop belongs to
}

interface MapProps {
  points: Point[];
  selectedPoint?: Point;
  /** Show only this day (1, 2, ...). Null or undefined shows every day. */
  selectedDay?: number | null;
  /** Called when a day is picked from the map's day filter. */
  onDayChange?: (day: number | null) => void;
}

// One colour per day, so each day stands out on the map and in the list.
const DAY_COLORS = [
  "#0ea5e9", // sky
  "#f97316", // orange
  "#22c55e", // green
  "#a855f7", // purple
  "#ef4444", // red
  "#eab308", // amber
  "#14b8a6", // teal
  "#ec4899", // pink
];

const colorForDay = (day?: number) =>
  DAY_COLORS[((day ?? 1) - 1) % DAY_COLORS.length];

const dayIcon = (day: number | undefined, index: number) =>
  L.divIcon({
    className: "",
    html: `<div style="
      background:${colorForDay(day)};
      color:white;
      width:28px;height:28px;border-radius:9999px;
      display:flex;align-items:center;justify-content:center;
      font:600 12px/1 system-ui,sans-serif;
      box-shadow:0 2px 6px rgba(0,0,0,.35);
      border:2px solid white;">${index + 1}</div>`,
    iconSize: [28, 28],
    iconAnchor: [14, 14],
    popupAnchor: [0, -14],
  });

const MapWithReviews = ({
  points,
  selectedDay = null,
  onDayChange,
}: MapProps) => {
  const [isClient, setIsClient] = useState(false);
  const [tilesReady, setTilesReady] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

  // Day numbers present in this trip, in order.
  const days = useMemo(() => {
    const set = new Set<number>();
    points.forEach((p) => p.day && set.add(p.day));
    return Array.from(set).sort((a, b) => a - b);
  }, [points]);

  // Points for the chosen day (or all of them), numbered per day.
  const visible = useMemo(
    () => (selectedDay ? points.filter((p) => p.day === selectedDay) : points),
    [points, selectedDay]
  );

  // Stops that share a spot (or are missing coordinates) would stack on top of each
  // other and hide their numbers. Spread duplicates around a small circle.
  const markerPositions = useMemo(() => {
    const groups = new Map<string, Point[]>();
    visible.forEach((p) => {
      const key = `${p.latitude.toFixed(4)},${p.longitude.toFixed(4)}`;
      groups.set(key, [...(groups.get(key) ?? []), p]);
    });
    const out = new Map<Point, [number, number]>();
    groups.forEach((group) => {
      group.forEach((p, i) => {
        if (group.length === 1) {
          out.set(p, [p.latitude, p.longitude]);
          return;
        }
        const angle = (2 * Math.PI * i) / group.length;
        const r = 0.0007; // about 75 m
        out.set(p, [p.latitude + r * Math.cos(angle), p.longitude + r * Math.sin(angle)]);
      });
    });
    return out;
  }, [visible]);

  const center: [number, number] =
    visible.length > 0
      ? [visible[0].latitude, visible[0].longitude]
      : [3.139, 101.6869]; // Kuala Lumpur as a fallback

  const getGoogleMapsUrl = (point: Point) => {
    if (point.placeId) {
      return `https://www.google.com/maps/place/?q=place_id:${point.placeId}`;
    }
    return `https://www.google.com/maps/search/?api=&query=${point.latitude},${point.longitude}`;
  };

  if (!isClient) return <MapLoader label="Preparing map…" />;

  // Number stops within each day, so Day 1 reads 1, 2, 3 and Day 2 starts again.
  const perDayIndex = new Map<Point, number>();
  const counters = new Map<number | undefined, number>();
  visible.forEach((p) => {
    const n = counters.get(p.day) ?? 0;
    perDayIndex.set(p, n);
    counters.set(p.day, n + 1);
  });

  return (
    <div className="flex h-full w-full flex-col gap-3">
      {/* Day filter, synced with the itinerary */}
      {days.length > 1 && (
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => onDayChange?.(null)}
            className={`rounded-full border px-3 py-1 text-sm transition ${
              !selectedDay ? "bg-foreground text-background" : "hover:bg-accent"
            }`}
          >
            All days
          </button>
          {days.map((day) => (
            <button
              key={day}
              type="button"
              onClick={() => onDayChange?.(day)}
              className="rounded-full border px-3 py-1 text-sm transition hover:bg-accent"
              style={
                selectedDay === day
                  ? { backgroundColor: colorForDay(day), color: "white", borderColor: colorForDay(day) }
                  : { borderColor: colorForDay(day) }
              }
            >
              Day {day}
            </button>
          ))}
        </div>
      )}

      <div className="relative min-h-[420px] flex-1 overflow-hidden rounded-xl dark:bg-gray-800">
        {!tilesReady && (
          <div className="absolute inset-0 z-[1000]">
            <MapLoader label="Loading map tiles…" />
          </div>
        )}
        <MapContainer
          key={`${selectedDay ?? "all"}-${visible.length}`}
          center={center}
          zoom={13}
          className="h-full w-full"
        >
          <TileLayer
            eventHandlers={{ load: () => setTilesReady(true) }}
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />

          {/* Route line through each day's stops, in the order they're planned */}
          {days
            .filter((day) => !selectedDay || day === selectedDay)
            .map((day) => {
              const route = visible
                .filter((p) => p.day === day)
                .map((p) => [p.latitude, p.longitude] as [number, number]);
              return route.length > 1 ? (
                <Polyline
                  key={`route-${day}`}
                  positions={route}
                  pathOptions={{ color: colorForDay(day), weight: 4, opacity: 0.7, dashArray: "6 8" }}
                />
              ) : null;
            })}

          {visible.map((point, index) => (
            <Marker
              key={`${point.day}-${point.name}-${index}`}
              position={markerPositions.get(point) ?? [point.latitude, point.longitude]}
              icon={dayIcon(point.day, perDayIndex.get(point) ?? index)}
            >
              <Popup>
                <div className="flex flex-col gap-2">
                  {point.day && (
                    <span
                      className="w-fit rounded-full px-2 py-0.5 text-xs font-semibold text-white"
                      style={{ backgroundColor: colorForDay(point.day) }}
                    >
                      Day {point.day}
                    </span>
                  )}
                  <strong className="text-lg">{point.name}</strong>
                  <p>{point.description}</p>
                  <a
                    href={getGoogleMapsUrl(point)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded bg-gray-800 px-3 py-1 text-center text-sm text-white hover:bg-gray-700 dark:bg-gray-200 dark:text-black dark:hover:bg-gray-300"
                  >
                    View on Google Maps
                  </a>
                </div>
              </Popup>
            </Marker>
          ))}
        </MapContainer>
      </div>
    </div>
  );
};

export default MapWithReviews;
