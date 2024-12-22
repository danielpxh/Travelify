import { GoogleGenerativeAI } from "@google/generative-ai";
import { differenceInDays } from "date-fns";
import { createClient } from "@supabase/supabase-js";
import { NextResponse } from "next/server";

// Initialize Supabase client
const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

// Initialize Google AI
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);

// Helper function to clean and parse JSON response
const parseAIResponse = (text: string) => {
  const cleanedText = text
    .replace(/^```json\s*/g, "")
    .replace(/\s*```$/g, "")
    .trim();

  try {
    return JSON.parse(cleanedText);
  } catch (error) {
    throw new Error(`Failed to parse AI response: ${error}`);
  }
};

// Helper function to validate itinerary structure
const validateItinerary = (itinerary: any) => {
  const requiredFields = [
    "name",
    "days",
    "budget",
    "fromPlace",
    "toPlace",
    "type",
    "with",
    "dailyPlans",
  ];
  const missingFields = requiredFields.filter((field) => !itinerary[field]);

  if (missingFields.length > 0) {
    throw new Error(
      `Invalid itinerary structure. Missing fields: ${missingFields.join(", ")}`
    );
  }

  return true;
};

export async function POST(req: Request) {
  try {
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

    const prompt = `
    You are a travel planning assistant that must respond with ONLY a raw JSON object.
    DO NOT include any markdown formatting, code blocks, or additional text.
    Generate a detailed ${tripDuration}-day travel itinerary for a trip to ${to}.
    The trip is planned for ${travelingWith} with a ${budget} budget, interested in ${activities.join(
      ", "
    )} activities, and preferring ${foodPreferences.join(", ")} food.

    Response must be a single JSON object with this exact structure:
    {
      "name": "Trip from ${from} to ${to}",
      "days": ${tripDuration},
      "budget": <number>,
      "fromPlace": "${from}",
      "toPlace": "${to}",
      "with": "${travelingWith.toLowerCase()}",
      "type": "${budget.toUpperCase()}",
      "dailyPlans": [
        {
          "dayNumber": <number>,
          "places": [
            {
              "name": <string>,
              "description": <string>,
              "latitude": <number>,
              "longitude": <number>
            }
          ],
          "restaurants": [
            {
              "name": <string>,
              "description": <string>,
              "latitude": <number>,
              "longitude": <number>
            }
          ],
          "activities": [
            {
              "name": <string>,
              "description": <string>,
              "latitude": <number>,
              "longitude": <number>
            }
          ]
        }
      ]
    }`;

    const model = genAI.getGenerativeModel({ model: "gemini-pro" });
    const result = await model.generateContent(prompt);
    const text = result.response.text();

    // Parse and validate the response
    console.log("AI Response:", text);
    const parsedItinerary = parseAIResponse(text);
    validateItinerary(parsedItinerary);

    // Generate a URL-friendly slug
    const slug = `${from}-to-${to}-${Date.now()}`
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");

    // Start a Supabase transaction
    const { data: tripData, error: tripError } = await supabase
      .from("trip")
      .insert({
        name: parsedItinerary.name,
        days: parsedItinerary.days,
        budget: parsedItinerary.budget,
        from_place: parsedItinerary.fromPlace,
        to_place: parsedItinerary.toPlace,
        type: parsedItinerary.type,
        with: parsedItinerary.with,
        slug,
      })
      .select()
      .single();

    if (tripError)
      throw new Error(`Failed to create trip: ${tripError.message}`);

    // Insert daily plans and their related data
    for (const plan of parsedItinerary.dailyPlans) {
      // Create daily plan
      const { data: dailyPlanData, error: dailyPlanError } = await supabase
        .from("dailyplan")
        .insert({
          day_number: plan.dayNumber,
          trip_id: tripData.id,
        })
        .select()
        .single();

      if (dailyPlanError)
        throw new Error(
          `Failed to create daily plan: ${dailyPlanError.message}`
        );

      // Insert places
      if (plan.places?.length > 0) {
        const { error: placesError } = await supabase.from("place").insert(
          plan.places.map((place: any) => ({
            name: place.name,
            description: place.description,
            latitude: place.latitude,
            longitude: place.longitude,
            dailyplan_id: dailyPlanData.id,
          }))
        );
        if (placesError)
          throw new Error(`Failed to create places: ${placesError.message}`);
      }

      // Insert restaurants
      if (plan.restaurants?.length > 0) {
        const { error: restaurantsError } = await supabase
          .from("restaurant")
          .insert(
            plan.restaurants.map((restaurant: any) => ({
              name: restaurant.name,
              description: restaurant.description,
              latitude: restaurant.latitude,
              longitude: restaurant.longitude,
              dailyplan_id: dailyPlanData.id,
            }))
          );
        if (restaurantsError)
          throw new Error(
            `Failed to create restaurants: ${restaurantsError.message}`
          );
      }

      // Insert activities
      if (plan.activities?.length > 0) {
        const { error: activitiesError } = await supabase
          .from("activity")
          .insert(
            plan.activities.map((activity: any) => ({
              name: activity.name,
              description: activity.description,
              latitude: activity.latitude,
              longitude: activity.longitude,
              dailyplan_id: dailyPlanData.id,
            }))
          );
        if (activitiesError)
          throw new Error(
            `Failed to create activities: ${activitiesError.message}`
          );
      }
    }

    return NextResponse.json({ success: true, slug });
  } catch (error: any) {
    console.error("Error generating trip:", error);
    return NextResponse.json(
      { success: false, error: error.message || "Failed to generate trip" },
      { status: 500 }
    );
  }
}
