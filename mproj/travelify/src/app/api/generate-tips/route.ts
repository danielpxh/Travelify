import { GoogleGenerativeAI } from "@google/generative-ai";
import { NextRequest, NextResponse } from "next/server";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);

export async function POST(req: NextRequest) {
  try {
    const { prompt } = await req.json();

    // Check if the prompt contains "Malaysia" or related keywords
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
    ];
    keywords.push(
      "Ipoh",
      "Cameron Highlands",
      "Genting Highlands",
      "Redang",
      "Tioman",
      "Perhentian",
      "Putrajaya",
      "Labuan",
      "Taman Negara",
      "Mount Kinabalu"
    );
    const isRelatedToMalaysia = keywords.some((keyword) =>
      prompt.includes(keyword)
    );

    if (!isRelatedToMalaysia) {
      return NextResponse.json(
        { error: "Prompt must be related to Malaysia" },
        { status: 400 }
      );
    }

    const model = genAI.getGenerativeModel({ model: "gemini-pro" });
    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();

    return NextResponse.json({ text });
  } catch (error) {
    console.error("Error generating tip:", error);
    return NextResponse.json(
      { error: "Failed to generate tip" },
      { status: 500 }
    );
  }
}
