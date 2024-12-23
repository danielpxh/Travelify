import { NextApiRequest, NextApiResponse } from "next";
import axios from "axios";

const OPENTRIPMAP_API_KEY = process.env.OPENTRIPMAP_API_KEY;
const OPENTRIPMAP_API_URL = "https://api.opentripmap.com/0.1/en";

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  const { city } = req.query;

  if (!city || typeof city !== "string") {
    return res.status(400).json({ error: "City parameter is required" });
  }

  try {
    // First, get the location coordinates
    const geonameUrl = `${OPENTRIPMAP_API_URL}/places/geoname`;
    const geonameResponse = await axios.get(geonameUrl, {
      params: {
        name: city,
        country: "my", // Malaysia country code
        apikey: OPENTRIPMAP_API_KEY,
      },
    });

    if (!geonameResponse.data) {
      return res.status(404).json({ error: "Location not found" });
    }

    const { lat, lon } = geonameResponse.data;

    // Then, get points of interest around that location
    const radius = 5000; // 5km radius
    const poiUrl = `${OPENTRIPMAP_API_URL}/places/radius`;
    const poiResponse = await axios.get(poiUrl, {
      params: {
        radius,
        lon,
        lat,
        kinds: "interesting_places,cultural,architecture,historic,natural",
        rate: "2h", // Get places that take about 2 hours to visit
        format: "json",
        apikey: OPENTRIPMAP_API_KEY,
      },
    });

    // Get detailed information for each place
    const places = await Promise.all(
      poiResponse.data.slice(0, 10).map(async (place: any) => {
        const detailUrl = `${OPENTRIPMAP_API_URL}/places/xid/${place.xid}`;
        const detailResponse = await axios.get(detailUrl, {
          params: {
            apikey: OPENTRIPMAP_API_KEY,
          },
        });
        return {
          ...place,
          details: detailResponse.data,
        };
      })
    );

    res.status(200).json(places);
  } catch (error) {
    console.error("Error fetching places:", error);
    res.status(500).json({ error: "An error occurred while fetching places" });
  }
}
