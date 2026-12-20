// Free helpers for using a planned day in the real world: a calendar file and a
// Google Maps route. No API keys needed.

type Stop = { name: string; description?: string; latitude: number; longitude: number };

export type ExportDay = {
  day_number: number;
  places: Stop[];
  restaurants: Stop[];
  activities: Stop[];
};

const stopsOf = (day: ExportDay) =>
  [...day.places, ...day.restaurants, ...day.activities].filter(
    (s) => Number.isFinite(s.latitude) && Number.isFinite(s.longitude) && (s.latitude || s.longitude)
  );

// ---- Calendar (.ics) ----

// Escapes text for iCalendar and folds long lines at 75 characters, as the format requires.
function icsText(value: string) {
  return value.replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\r?\n/g, "\\n");
}

function fold(line: string) {
  const parts: string[] = [];
  let rest = line;
  while (rest.length > 75) {
    parts.push(rest.slice(0, 75));
    rest = " " + rest.slice(75);
  }
  parts.push(rest);
  return parts.join("\r\n");
}

const ymd = (d: Date) =>
  `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, "0")}${String(d.getDate()).padStart(2, "0")}`;

// One all-day calendar event (VEVENT lines) for a single day.
function eventLines(tripName: string, day: ExportDay, date: Date): string[] {
  const next = new Date(date.getFullYear(), date.getMonth(), date.getDate() + 1);
  const section = (title: string, items: Stop[]) =>
    items.length ? `${title}:\n${items.map((i: Stop) => `- ${i.name}`).join("\n")}` : "";
  const description = [
    section("See", day.places),
    section("Eat", day.restaurants),
    section("Do", day.activities),
  ]
    .filter(Boolean)
    .join("\n\n");
  const stamp = new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
  return [
    "BEGIN:VEVENT",
    `UID:travelify-${ymd(date)}-${day.day_number}-${stamp}@travelify`,
    `DTSTAMP:${stamp}`,
    `DTSTART;VALUE=DATE:${ymd(date)}`,
    `DTEND;VALUE=DATE:${ymd(next)}`,
    `SUMMARY:${icsText(`${tripName} · Day ${day.day_number}`)}`,
    `DESCRIPTION:${icsText(description)}`,
    "END:VEVENT",
  ];
}

function calendarFile(events: string[]): string {
  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Travelify//Trip Planner//EN",
    "CALSCALE:GREGORIAN",
    ...events,
    "END:VCALENDAR",
  ].map(fold).join("\r\n") + "\r\n";
}

// Calendar file for one day.
export function buildDayIcs(opts: { tripName: string; day: ExportDay; date: Date }): string {
  return calendarFile(eventLines(opts.tripName, opts.day, opts.date));
}

// Calendar file for the whole trip: one all-day event per day.
export function buildTripIcs(opts: {
  tripName: string;
  days: { day: ExportDay; date: Date }[];
}): string {
  const events = opts.days.flatMap((d) => eventLines(opts.tripName, d.day, d.date));
  return calendarFile(events);
}

export function downloadFile(filename: string, content: string, type: string) {
  const url = URL.createObjectURL(new Blob([content], { type }));
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

// ---- Google Maps route ----

// Opens the day's stops in order. Google's link takes up to 9 points: the first is
// the start, the last is the end, and up to 7 stops in between.
export function dayRouteUrl(day: ExportDay): string | null {
  const stops = stopsOf(day);
  if (stops.length < 2) return null;
  const pt = (s: Stop) => `${s.latitude},${s.longitude}`;
  const origin = pt(stops[0]);
  const destination = pt(stops[stops.length - 1]);
  const waypoints = stops.slice(1, -1).slice(0, 7).map(pt).join("|");
  const params = new URLSearchParams({
    api: "1",
    origin,
    destination,
    travelmode: "driving",
  });
  if (waypoints) params.set("waypoints", waypoints);
  return `https://www.google.com/maps/dir/?${params.toString()}`;
}
