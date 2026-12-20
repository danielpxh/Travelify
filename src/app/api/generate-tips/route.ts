import { NextRequest, NextResponse } from "next/server";
import { getAIProvider } from "@/lib/ai";
import { stripMarkdown } from "@/lib/text";
import { mentionsMalaysia, MALAYSIA_ONLY_MESSAGE } from "@/lib/malaysia";

// Helper function to fetch related images from an external API
const fetchRelatedImages = async (location: string) => {
  const apiKey = process.env.IMAGE_API_KEY;
  if (!apiKey) return [];
  const apiUrl = `https://api.unsplash.com/search/photos?query=${encodeURIComponent(
    location
  )}&client_id=${apiKey}`;

  try {
    const response = await fetch(apiUrl);
    const data = await response.json();
    return (data.results ?? []).slice(0, 9).map((image: any) => image.urls.small);
  } catch (error) {
    console.error("Error fetching images:", error);
    return [];
  }
};

// Helper function to check if the location is in Malaysia using OpenCage Geocoding API
const isLocationInMalaysia = async (location: string) => {
  const apiKey = process.env.OPENCAGE_API_KEY;
  // If geocoding isn't configured, don't block the request.
  if (!apiKey) return true;
  const apiUrl = `https://api.opencagedata.com/geocode/v1/json?q=${encodeURIComponent(
    location
  )}&key=${apiKey}`;

  try {
    const response = await fetch(apiUrl);
    const data = await response.json();
    const country = data.results?.[0]?.components?.country;
    return country === "Malaysia";
  } catch (error) {
    console.error("Error checking location:", error);
    return false;
  }
};

const enhancePrompt = (prompt: string) => {
  return `As a local Malaysian travel expert, please provide detailed advice about ${prompt}.
Include specific recommendations, cultural insights, and practical tips where relevant.
Consider local customs, weather, and current travel conditions.
Format the response in a clear, easy-to-read manner with relevant details about locations, costs (in MYR), and best times to visit.
Structure the response with clear sections using • bullets for better readability.`;
};

export async function POST(req: NextRequest) {
  try {
    const { prompt, provider } = await req.json();

    if (!prompt || typeof prompt !== "string") {
      return NextResponse.json(
        { error: "A prompt is required" },
        { status: 400 }
      );
    }

    const isRelatedToMalaysia =
      mentionsMalaysia(prompt) || (await isLocationInMalaysia(prompt));
    if (!isRelatedToMalaysia) {
      return NextResponse.json(
        { error: MALAYSIA_ONLY_MESSAGE },
        { status: 400 }
      );
    }

    const relatedImages = await fetchRelatedImages(prompt);

    // Provider is chosen by the user (optional); defaults to Gemini.
    const ai = getAIProvider(provider);
    const text = await ai.generateText(enhancePrompt(prompt), {
      temperature: 0.7,
      system:
        "You are a knowledgeable, friendly Malaysian travel expert. Be concrete and practical.",
    });

    return NextResponse.json({
      text: stripMarkdown(text),
      images: relatedImages,
      provider: ai.id,
      model: ai.model,
    });
  } catch (error: any) {
    console.error("Error generating tip:", error);
    return NextResponse.json(
      { error: error?.message || "Failed to generate tip" },
      { status: 500 }
    );
  }
}
