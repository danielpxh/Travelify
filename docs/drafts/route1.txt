import { GoogleGenerativeAI } from "@google/generative-ai";
import { differenceInDays } from "date-fns";
import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { createRouteHandlerClient } from "@supabase/auth-helpers-nextjs";

// Helper function to clean and parse JSON response
const parseAIResponse = (text: string) => {
  // Log the raw response for debugging
  console.log("Raw AI response:", text);
  console.log("Response length:", text.length);

  // Try to find JSON content within the response
  let jsonContent = text;

  // If the response contains markdown code blocks, extract the JSON
  if (text.includes("```")) {
    const jsonMatch = text.match(/```(?:json)?\s*([\s\S]*?)```/);
    if (jsonMatch) {
      jsonContent = jsonMatch[1].trim();
    }
  }

  // Log the extracted JSON content
  console.log("Extracted JSON content:", jsonContent);

  try {
    return JSON.parse(jsonContent);
  } catch (error) {
    // Try to repair common JSON issues
    let repairedJson = jsonContent;

    // Remove any trailing commas before closing braces/brackets
    repairedJson = repairedJson.replace(/,(\s*[}\]])/g, "$1");

    // Try to complete any unclosed strings or objects
    const openBraces = (repairedJson.match(/{/g) || []).length;
    const closeBraces = (repairedJson.match(/}/g) || []).length;
    const openBrackets = (repairedJson.match(/\[/g) || []).length;
    const closeBrackets = (repairedJson.match(/\]/g) || []).length;

    // Add missing closing braces/brackets
    repairedJson += "}".repeat(Math.max(0, openBraces - closeBraces));
    repairedJson += "]".repeat(Math.max(0, openBrackets - closeBrackets));

    // Log the repaired JSON
    console.log("Repaired JSON:", repairedJson);

    try {
      return JSON.parse(repairedJson);
    } catch (innerError) {
      throw new Error(
        `Failed to parse AI response. Length: ${text.length}, Error: ${innerError}`
      );
    }
  }
};

// Helper function to create a basic daily plan structure
const createBasicDailyPlan = (dayNumber: number) => ({
  dayNumber,
  places: [],
  restaurants: [],
  activities: [],
});

export async function POST(req: Request) {
  try {
    // Initialize Supabase client with cookies for auth
    const cookieStore = cookies();
    const supabase = createRouteHandlerClient({ cookies: () => cookieStore });

    // Get the authenticated user
    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser();

    if (userError || !user?.email) {
      throw new Error("Not authenticated");
    }

    const body = await req.json();
    const {
      from,
      to,
      dateRange,
      budget,
      travelingWith,
      activities,
      foodPreferences,
    } = body;

    const tripDuration = differenceInDays(
      new Date(dateRange.to),
      new Date(dateRange.from)
    );

    // Initialize Google AI
    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);

    const prompt = `Create a travel itinerary JSON for these parameters:
- Days: ${tripDuration}
- From: ${from}
- To: ${to}
- Budget: ${budget}
- Travelers: ${travelingWith}
- Activities: ${activities.join(", ")}
- Food: ${foodPreferences.join(", ")}

Respond ONLY with a JSON object. No markdown, no explanations.
Keep descriptions under 100 characters.
Include exactly one restaurant and one activity per day.
Limit places to 2 per day.

Structure:
{
  "name": "Trip from ${from} to ${to}",
  "days": ${tripDuration},
  "budget": <number 500-5000>,
  "fromPlace": "${from}",
  "toPlace": "${to}",
  "with": "${travelingWith.toLowerCase()}",
  "type": "${budget.toUpperCase()}",
  "dailyPlans": [
    {
      "dayNumber": <1-${tripDuration}>,
      "places": [{"name": "", "description": "", "latitude": 0, "longitude": 0}],
      "restaurants": [{"name": "", "description": "", "latitude": 0, "longitude": 0}],
      "activities": [{"name": "", "description": "", "latitude": 0, "longitude": 0}]
    }
  ]
}`;

    const model = await genAI.getGenerativeModel({
      model: "gemini-pro",
      generationConfig: {
        temperature: 0.7,
        topK: 40,
        topP: 0.95,
        maxOutputTokens: 2048,
        stopSequences: ["}]}", "```"],
      },
    });

    const result = await model.generateContent(prompt);
    const text = await result.response.text();

    let parsedItinerary;
    try {
      parsedItinerary = parseAIResponse(text);
      // Convert fromPlace and toPlace to from_place and to_place
      if (parsedItinerary) {
        parsedItinerary.from_place = parsedItinerary.fromPlace;
        parsedItinerary.to_place = parsedItinerary.toPlace;
        delete parsedItinerary.fromPlace;
        delete parsedItinerary.toPlace;
      }
    } catch (error) {
      parsedItinerary = {
        name: `Trip from ${from} to ${to}`,
        days: tripDuration,
        budget: 1000,
        from_place: from, // Changed from fromPlace to from_place
        to_place: to, // Changed from toPlace to to_place
        with: travelingWith.toLowerCase(),
        type: budget.toUpperCase(),
        dailyPlans: Array.from({ length: tripDuration }, (_, i) =>
          createBasicDailyPlan(i + 1)
        ),
      };
    }

    // Generate slug
    const slug = `${from}-to-${to}-${Date.now()}`
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");

    // Use the email from the authenticated user
    const userEmail = user.email;
    console.log("User email for trip insertion:", userEmail);

    // Database operations
    try {
      const { data: tripData, error: tripError } = await supabase
        .from("trip")
        .insert({
          name: parsedItinerary.name,
          days: parsedItinerary.days,
          budget: parsedItinerary.budget,
          from_place: parsedItinerary.from_place, // Using consistent field name
          to_place: parsedItinerary.to_place, // Using consistent field name
          type: parsedItinerary.type,
          with: parsedItinerary.with,
          slug,
          email: userEmail,
        })
        .select()
        .single();

      if (tripError) {
        console.error("Trip insertion error:", tripError);
        throw tripError;
      }

      // Process daily plans sequentially
      for (const plan of parsedItinerary.dailyPlans) {
        const { data: dailyPlanData, error: dailyPlanError } = await supabase
          .from("dailyplan")
          .insert({
            day_number: plan.dayNumber,
            trip_id: tripData.id,
          })
          .select()
          .single();

        if (dailyPlanError) throw dailyPlanError;

        if (plan.places?.length) {
          await supabase.from("place").insert(
            plan.places.map((place: any) => ({
              name: place.name,
              description: place.description,
              latitude: place.latitude,
              longitude: place.longitude,
              dailyplan_id: dailyPlanData.id,
            }))
          );
        }

        if (plan.restaurants?.length) {
          await supabase.from("restaurant").insert(
            plan.restaurants.map((restaurant: any) => ({
              name: restaurant.name,
              description: restaurant.description,
              latitude: restaurant.latitude,
              longitude: restaurant.longitude,
              dailyplan_id: dailyPlanData.id,
            }))
          );
        }

        if (plan.activities?.length) {
          await supabase.from("activity").insert(
            plan.activities.map((activity: any) => ({
              name: activity.name,
              description: activity.description,
              latitude: activity.latitude,
              longitude: activity.longitude,
              dailyplan_id: dailyPlanData.id,
            }))
          );
        }
      }

      return NextResponse.json({ success: true, slug });
    } catch (dbError: any) {
      throw new Error(`Database operation failed: ${dbError.message}`);
    }
  } catch (error: any) {
    console.error("Error generating trip:", error);
    return NextResponse.json(
      { success: false, error: error.message || "Failed to generate trip" },
      { status: 500 }
    );
  }
}
