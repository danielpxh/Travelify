import { NextResponse } from "next/server";
import axios from "axios";

const OPENTRIPMAP_API_KEY = process.env.OPENTRIPMAP_API_KEY;
const OPENTRIPMAP_API_URL = "https://api.opentripmap.com/0.1/en";

async function getPlaceDetails(xid: string) {
  try {
    const response = await axios.get(
      `${OPENTRIPMAP_API_URL}/places/xid/${xid}`,
      {
        params: {
          apikey: OPENTRIPMAP_API_KEY,
        },
      }
    );
    return response.data;
  } catch (error) {
    console.error(`Error fetching place details for ${xid}:`, error);
    return null;
  }
}

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const search = searchParams.get("search");

    if (!search) {
      return NextResponse.json(
        { error: "Search parameter is required" },
        { status: 400 }
      );
    }

    const geonameUrl = `${OPENTRIPMAP_API_URL}/places/geoname`;
    const geonameResponse = await axios.get(geonameUrl, {
      params: {
        name: search,
        country: "my",
        apikey: OPENTRIPMAP_API_KEY,
      },
    });

    if (!geonameResponse.data) {
      return NextResponse.json(
        { error: "Location not found" },
        { status: 404 }
      );
    }

    const { lat, lon } = geonameResponse.data;

    const radius = 2000;
    const poiUrl = `${OPENTRIPMAP_API_URL}/places/radius`;
    const poiResponse = await axios.get(poiUrl, {
      params: {
        radius,
        lon,
        lat,
        kinds: "interesting_places",
        rate: "3",
        format: "json",
        apikey: OPENTRIPMAP_API_KEY,
      },
    });

    const detailedPlaces = await Promise.all(
      poiResponse.data.slice(0, 5).map(async (place: any) => {
        const details = await getPlaceDetails(place.xid);
        return {
          name: place.name || search,
          description:
            details?.wikipedia_extracts?.text ||
            details?.info?.descr ||
            `A popular destination in ${search}, Malaysia.`,
          attractions: place.kinds.split(","),
          image:
            details?.preview?.source ||
            `https://picsum.photos/seed/${place.xid}/400/300`,
          bestTimeToVisit: "November to March (Dry Season)",
          estimatedBudget: "RM 100 - RM 500 per day",
          location: {
            lat: place.point.lat,
            lon: place.point.lon,
          },
          kinds: place.kinds,
          openingHours: details?.info?.opening_hours || "Varies",
          website: details?.info?.url || null,
          address: details?.address || null,
        };
      })
    );

    return NextResponse.json(detailedPlaces);
  } catch (error) {
    console.error("Error fetching destinations:", error);
    if (axios.isAxiosError(error)) {
      return NextResponse.json(
        { error: `API Error: ${error.response?.data?.error || error.message}` },
        { status: error.response?.status || 500 }
      );
    }
    return NextResponse.json(
      { error: "An unexpected error occurred while fetching destinations" },
      { status: 500 }
    );
  }
}
