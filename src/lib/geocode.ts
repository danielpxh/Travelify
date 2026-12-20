// Looks up a real map location for a stop by its name, using OpenCage.
// AI-written coordinates are often guesses (some land in the sea), so stops are
// checked against a geocoder instead. Results are cached in memory.
const cache = new Map<string, { lat: number; lng: number } | null>();
let lastRequestAt = 0;
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

export async function geocodeStop(
  name: string,
  destination: string
): Promise<{ lat: number; lng: number } | null> {
  const apiKey = process.env.OPENCAGE_API_KEY;
  if (!apiKey) return null;

  const query = `${name}, ${destination}, Malaysia`;
  if (cache.has(query)) return cache.get(query) ?? null;

  const url =
    "https://api.opencagedata.com/geocode/v1/json?" +
    new URLSearchParams({
      q: query,
      key: apiKey,
      limit: "1",
      countrycode: "my",
      no_annotations: "1",
    });

  try {
    const wait = 1100 - (Date.now() - lastRequestAt);
    if (wait > 0) await sleep(wait);
    lastRequestAt = Date.now();
    const res = await fetch(url);
    const data = await res.json();
    const hit = data.results?.[0]?.geometry;
    const result =
      hit && data.results[0].components?.country === "Malaysia"
        ? { lat: hit.lat as number, lng: hit.lng as number }
        : null;
    cache.set(query, result);
    return result;
  } catch (error) {
    console.error("Geocoding failed for", name, error);
    return null;
  }
}
