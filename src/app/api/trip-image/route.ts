import { NextRequest, NextResponse } from "next/server";

// Finds one photo for a place, so the timeline can show pictures.
// Uses the Unsplash key already in IMAGE_API_KEY. Results are cached in memory.
const cache = new Map<string, string | null>();

export async function GET(req: NextRequest) {
  const query = req.nextUrl.searchParams.get("q")?.trim();
  if (!query) {
    return NextResponse.json({ url: null }, { status: 400 });
  }
  if (cache.has(query)) {
    return NextResponse.json({ url: cache.get(query) });
  }

  const key = process.env.IMAGE_API_KEY;
  if (!key) return NextResponse.json({ url: null });

  try {
    const res = await fetch(
      `https://api.unsplash.com/search/photos?per_page=1&orientation=landscape&query=${encodeURIComponent(query)}`,
      { headers: { Authorization: `Client-ID ${key}` } }
    );
    const data = await res.json();
    const url: string | null = data.results?.[0]?.urls?.regular ?? null;
    cache.set(query, url);
    return NextResponse.json({ url });
  } catch (error) {
    console.error("Trip image lookup failed:", error);
    return NextResponse.json({ url: null });
  }
}
