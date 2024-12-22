import { NextResponse } from "next/server";
import { GoogleGenerativeAI } from "@google/generative-ai";
import { rateLimit } from "@/lib/rate-limit";

interface Destination {
  name: string;
  description: string;
  activities: string[];
  bestTimeToVisit: string;
  estimatedBudget: string;
  imagePrompt: string;
}

const limiter = rateLimit({
  interval: 60 * 1000, // 1 minute
  uniqueTokenPerInterval: 500, // Max 500 users per second
});

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || "");

// Helper function to clean and format the AI response
function cleanAndFormatResponse(text: string): string {
  return text
    .replace(/```json\n?|\n?```/g, "") // Remove markdown code blocks
    .replace(/^[\s\n]*|\s*$/g, "") // Remove leading/trailing whitespace
    .replace(/\\n/g, " ") // Replace literal \n with space
    .replace(/\n/g, " ") // Replace actual newlines with space
    .replace(/(\d+)\s+per\s+day/g, '"$1 MYR per day"') // Quote "X per day" values
    .replace(/:\s*(\d+)\s*,/g, ': "$1",') // Quote bare numbers
    .replace(/,\s*}/g, "}") // Remove trailing commas
    .replace(/,\s*]/g, "]") // Remove trailing commas in arrays
    .trim();
}

// Helper function to validate destination data
function validateDestination(item: any): item is Destination {
  return (
    typeof item === "object" &&
    typeof item.name === "string" &&
    typeof item.description === "string" &&
    Array.isArray(item.activities) &&
    item.activities.every((activity: any) => typeof activity === "string") &&
    typeof item.bestTimeToVisit === "string" &&
    typeof item.estimatedBudget === "string" &&
    typeof item.imagePrompt === "string"
  );
}

// Helper function to safely get error message
function getErrorMessage(error: unknown): string {
  if (error instanceof Error) return error.message;
  if (error && typeof error === "object" && "message" in error) {
    return String(error.message);
  }
  return String(error);
}

export async function POST(request: Request) {
  try {
    // Apply rate limiting
    await limiter.check(5, "GEMINI_API_RATE_LIMIT");

    const { preferences } = await request.json();
    const model = genAI.getGenerativeModel({ model: "gemini-pro" });

    // Enhanced prompt with explicit formatting instructions
    const promptWithFormat = `${preferences}

IMPORTANT: Respond with valid JSON data only. Format all numeric values with units (like budget) as strings.
Example format:
[
  {
    "name": "City Name",
    "description": "Description text",
    "activities": ["Activity 1", "Activity 2"],
    "bestTimeToVisit": "Season",
    "estimatedBudget": "X MYR per day",
    "imagePrompt": "Image description"
  }
]`;

    const result = await model.generateContent(promptWithFormat);
    const text = result.response.text();

    // Clean and format the response
    const cleanJson = cleanAndFormatResponse(text);

    // Parse JSON with error handling
    let data: any;
    try {
      data = JSON.parse(cleanJson);
    } catch (parseError) {
      console.error("Initial JSON parse failed:", parseError);
      console.log("Raw response:", text);
      console.log("Cleaned response:", cleanJson);

      // Try to extract JSON from the response if it contains other text
      const jsonMatch = cleanJson.match(/\[.*\]|\{.*\}/s);
      if (jsonMatch) {
        try {
          data = JSON.parse(jsonMatch[0]);
        } catch {
          throw new Error("Could not extract valid JSON from response");
        }
      } else {
        throw new Error("Could not extract valid JSON from response");
      }
    }

    // Validate the data structure
    if (!Array.isArray(data)) {
      throw new Error("Expected array of recommendations");
    }

    if (data.length === 0) {
      return NextResponse.json(
        { error: "No recommendations generated. Please try again." },
        { status: 500 }
      );
    }

    // Validate each destination and normalize the data
    const validatedData = data.map((item) => {
      if (!validateDestination(item)) {
        throw new Error(
          "Generated data is missing required fields or has invalid types"
        );
      }

      return {
        name: item.name.trim(),
        description: item.description.trim(),
        activities: item.activities.map((a) => a.trim()),
        bestTimeToVisit: item.bestTimeToVisit.trim(),
        estimatedBudget: item.estimatedBudget.trim(),
        imagePrompt: item.imagePrompt.trim(),
      };
    });

    return NextResponse.json(validatedData);
  } catch (error: unknown) {
    const errorMessage = getErrorMessage(error);
    console.error("Error generating travel info:", errorMessage);

    if (errorMessage.includes("Too many requests")) {
      return NextResponse.json(
        { error: "Too many requests. Please try again later." },
        { status: 429 }
      );
    }

    if (errorMessage.includes("Could not extract valid JSON")) {
      return NextResponse.json(
        {
          error:
            "Unable to generate proper recommendations. Please try again with different preferences.",
        },
        { status: 500 }
      );
    }

    return NextResponse.json(
      { error: "An error occurred while generating travel information." },
      { status: 500 }
    );
  }
}
