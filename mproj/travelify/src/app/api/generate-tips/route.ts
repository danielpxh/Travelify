import { GoogleGenerativeAI } from "@google/generative-ai";
import { NextRequest, NextResponse } from "next/server";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);

// Helper function to fetch related images from an external API
const fetchRelatedImages = async (location: string) => {
  const apiKey = process.env.IMAGE_API_KEY!;
  const apiUrl = `https://api.unsplash.com/search/photos?query=${encodeURIComponent(location)}&client_id=${apiKey}`;

  try {
    const response = await fetch(apiUrl);
    const data = await response.json();
    return data.results.slice(0, 9).map((image: any) => image.urls.small);
  } catch (error) {
    console.error("Error fetching images:", error);
    return [];
  }
};

export async function POST(req: NextRequest) {
  try {
    const { prompt } = await req.json();
    const keywords = [
      "Malaysia",
      "Kuala Lumpur",
      "Penang",
      "Langkawi",
      "Malaysian",
      "Borneo",
      "Malacca",
      "Johor",
      "Sabah",
      "Sarawak",
      "Perlis",
      "Kedah",
      "Kelantan",
      "Terengganu",
      "Pahang",
      "Selangor",
      "Negeri Sembilan",
      "Melaka",
      "Perak",
      "Ipoh",
      "Cameron Highlands",
      "Genting Highlands",
      "Redang",
      "Tioman",
      "Perhentian",
      "Putrajaya",
      "Labuan",
      "Taman Negara",
      "Mount Kinabalu",
    ];

    const isRelatedToMalaysia = keywords.some((keyword) =>
      prompt.toLowerCase().includes(keyword.toLowerCase())
    );

    if (!isRelatedToMalaysia) {
      return NextResponse.json(
        { error: "Prompt must be related to Malaysia" },
        { status: 400 }
      );
    }

    // Get relevant images based on the prompt
    const relatedImages = await fetchRelatedImages(prompt);

    const enhancePrompt = (prompt: string) => {
      return `As a local Malaysian travel expert, please provide detailed advice about ${prompt}.
      Include specific recommendations, cultural insights, and practical tips where relevant.
      Consider local customs, weather, and current travel conditions.
      Format the response in a clear, easy-to-read manner with relevant details about locations, costs (in MYR), and best times to visit.
      Structure the response with clear sections using • bullets for better readability.`;
    };

    const model = genAI.getGenerativeModel({ model: "gemini-pro" });
    const result = await model.generateContent(enhancePrompt(prompt));
    const response = await result.response;
    const text = response.text();

    return NextResponse.json({
      text,
      images: relatedImages,
    });
  } catch (error) {
    console.error("Error generating tip:", error);
    return NextResponse.json(
      { error: "Failed to generate tip" },
      { status: 500 }
    );
  }
}
