import { differenceInDays } from "date-fns";
import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getAIProvider } from "@/lib/ai";
import { stripMarkdown } from "@/lib/text";
import { geocodeStop } from "@/lib/geocode";
import {
  canonicalMalaysiaPlace,
  mentionsMalaysia,
  MALAYSIA_ONLY_MESSAGE,
} from "@/lib/malaysia";

// Helper function to clean and parse JSON response
const parseAIResponse = (text: string) => {
  let jsonContent = text;

  if (text.includes("```")) {
    const jsonMatch = text.match(/```(?:json)?\s*([\s\S]*?)```/);
    if (jsonMatch) {
      jsonContent = jsonMatch[1].trim();
    }
  }

  try {
    return JSON.parse(jsonContent);
  } catch (error) {
    let repairedJson = jsonContent;
    repairedJson = repairedJson.replace(/,(\s*[}\]])/g, "$1");

    const openBraces = (repairedJson.match(/{/g) || []).length;
    const closeBraces = (repairedJson.match(/}/g) || []).length;
    const openBrackets = (repairedJson.match(/\[/g) || []).length;
    const closeBrackets = (repairedJson.match(/\]/g) || []).length;

    repairedJson += "}".repeat(Math.max(0, openBraces - closeBraces));
    repairedJson += "]".repeat(Math.max(0, openBrackets - closeBrackets));

    try {
      return JSON.parse(repairedJson);
    } catch (innerError) {
      throw new Error(
        `Failed to parse AI response. Length: ${text.length}, Error: ${innerError}`
      );
    }
  }
};

// Helper function to create a basic daily plan structure (fallback)
const createBasicDailyPlan = (dayNumber: number) => ({
  dayNumber,
  places: [
    {
      name: "Default Place",
      description: "Default description",
      latitude: 0,
      longitude: 0,
    },
  ],
  restaurants: [
    {
      name: "Default Restaurant",
      description: "Default description",
      latitude: 0,
      longitude: 0,
    },
  ],
  activities: [
    {
      name: "Default Activity",
      description: "Default description",
      latitude: 0,
      longitude: 0,
    },
  ],
});

export async function POST(req: Request) {
  try {
    const supabase = await createSupabaseServerClient();

    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser();

    if (userError || !user?.email) {
      throw new Error("Not authenticated");
    }

    const body = await req.json();
    let {
      from,
      to,
      dateRange,
      budget,
      travelingWith,
      activities,
      foodPreferences,
      interests,
      mustSeeDestinations,
      pace, // Relaxed | Balanced | Packed (optional; defaults to Balanced)
      provider, // optional user-selected AI provider; defaults to Gemini
    } = body;

    // Malaysia-only rule, enforced on the server too (the form check can be bypassed).
    from = canonicalMalaysiaPlace(String(from ?? ""));
    to = canonicalMalaysiaPlace(String(to ?? ""));

    if (!mentionsMalaysia(String(from ?? "")) || !mentionsMalaysia(String(to ?? ""))) {
      return NextResponse.json(
        { success: false, error: MALAYSIA_ONLY_MESSAGE },
        { status: 400 }
      );
    }

    // Translate the chosen pace into concrete guidance for the model.
    const paceGuidance: Record<string, string> = {
      Relaxed:
        "Keep each day light: about 1 place, 1 activity, and 1-2 restaurants. Leave breathing room.",
      Balanced:
        "A comfortable mix: about 2 places, 1-2 activities, and 2 restaurants per day.",
      Packed:
        "Fit in as much as reasonable: 3+ places, 2-3 activities, and 2-3 restaurants per day.",
    };
    const resolvedPace = pace && paceGuidance[pace] ? pace : "Balanced";

    const tripDuration = differenceInDays(
      new Date(dateRange.to),
      new Date(dateRange.from)
    );

    const prompt = `Create a travel itinerary JSON for these parameters:
- Days: ${tripDuration}
- From: ${from}
- To: ${to}
- Budget: ${budget}
- Travelers: ${travelingWith}
- Pace: ${resolvedPace} (${paceGuidance[resolvedPace]})
- Activities: ${activities.join(", ")}
- Food: ${foodPreferences.join(", ")}${
      interests ? `\n- Other interests: ${interests}` : ""
    }${
      mustSeeDestinations
        ? `\n- Must-see destinations: ${mustSeeDestinations}`
        : ""
    }

IMPORTANT: All places, restaurants, and activities MUST be located within or very close to ${to}. Do not include locations that are far from the destination.
IMPORTANT: Keep each day's stops within about 15 km of each other (one area or town). Order each day's stops so the route is short and runs from morning to evening. Never put far-apart areas on the same day.
IMPORTANT: Every day needs a lunch and a dinner. Add a breakfast or a snack only where it fits naturally. Every restaurant must have a "meal" value: breakfast, lunch, snack or dinner.
IMPORTANT: Use real, well-known, currently-operating places with accurate latitude/longitude coordinates.

Respond ONLY with a JSON object. No markdown, no explanations.
Keep descriptions under 100 characters.
IMPORTANT: Include at least one restaurant, one activity, and one place per day.
IMPORTANT: The more detailed and realistic the itinerary, the better.
IMPORTANT: More places, restaurants, and activities are welcome depending on the budget type (Budget, Moderate, Luxury).
Try to include a variety of activities and food options.
IMPORTANT: The itinerary should be suitable for the travelers and the budget type.
IMPORTANT: Match the requested pace (${resolvedPace}): ${paceGuidance[resolvedPace]}
${interests ? "Weave in the traveler's stated interests where it fits.\n" : ""}${
      mustSeeDestinations
        ? "Make sure the listed must-see destinations appear in the plan.\n"
        : ""
    }
Structure:
{
  "name": "Trip from ${from} to ${to}",
  "days": ${tripDuration},
  "budget": <number 500-5000>,
  "from_place": "${from}",
  "to_place": "${to}",
  "with": "${travelingWith.toLowerCase()}",
  "type": "${budget.toUpperCase()}",
  "dailyPlans": [
    {
      "dayNumber": <1-${tripDuration}>,
      "places": [{"name": "", "description": "", "latitude": 0, "longitude": 0}],
      "restaurants": [{"meal": "breakfast | lunch | snack | dinner", "name": "", "description": "", "latitude": 0, "longitude": 0}],
      "activities": [{"name": "", "description": "", "latitude": 0, "longitude": 0}]
    }
  ]
}`;

    // Provider is chosen by the user (optional); defaults to Gemini.
    const ai = getAIProvider(provider);
    const text = await ai.generateText(prompt, {
      temperature: 0.7,
      maxOutputTokens: 4096,
      json: true,
      system:
        "You are an expert Malaysian travel planner. You output only valid JSON matching the requested schema.",
    });

    if (!text) {
      throw new Error("AI response is empty");
    }

    let parsedItinerary;
    try {
      parsedItinerary = parseAIResponse(stripMarkdown(text));
    } catch (error) {
      console.warn("Failed to parse AI response, creating basic itinerary");
      parsedItinerary = {
        name: `Trip from ${from} to ${to}`,
        days: tripDuration,
        budget: 1000,
        from_place: from,
        to_place: to,
        with: travelingWith.toLowerCase(),
        type: budget.toUpperCase(),
        dailyPlans: Array.from({ length: tripDuration }, (_, i) =>
          createBasicDailyPlan(i + 1)
        ),
      };
    }

    // Replace AI-guessed coordinates with looked-up ones, so pins land on real places.
    // If lookup fails, the AI coordinates are kept.
    for (const plan of parsedItinerary.dailyPlans) {
      for (const list of [plan.places, plan.restaurants, plan.activities]) {
        for (const stop of list ?? []) {
          const found = await geocodeStop(stop.name, parsedItinerary.to_place);
          if (found) {
            stop.latitude = found.lat;
            stop.longitude = found.lng;
          }
        }
      }
    }

    const slug = `${from}-to-${to}-${Date.now()}`
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");

    const userEmail = user.email;

    try {
      const { data: tripData, error: tripError } = await supabase
        .from("trip")
        .insert({
          name: parsedItinerary.name,
          days: parsedItinerary.days,
          budget: parsedItinerary.budget,
          from_place: parsedItinerary.from_place,
          to_place: parsedItinerary.to_place,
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

      // Saved separately so a missing start_date column never blocks the trip.
      const startDate = new Date(dateRange.from);
      const startIso = `${startDate.getFullYear()}-${String(startDate.getMonth() + 1).padStart(2, "0")}-${String(startDate.getDate()).padStart(2, "0")}`;
      const { error: startError } = await supabase
        .from("trip")
        .update({ start_date: startIso })
        .eq("id", tripData.id);
      if (startError) console.warn("Could not save start_date:", startError.message);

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
          for (const place of plan.places) {
            await supabase.from("place").insert({
              name: place.name,
              description: place.description,
              latitude: place.latitude,
              longitude: place.longitude,
              dailyplan_id: dailyPlanData.id,
            });
          }
        }

        if (plan.restaurants?.length) {
          for (const restaurant of plan.restaurants) {
            const row = {
              name: restaurant.name,
              description: restaurant.description,
              latitude: restaurant.latitude,
              longitude: restaurant.longitude,
              dailyplan_id: dailyPlanData.id,
            };
            // Try with the meal column first; fall back if the column is not in the database yet.
            const { error: mealError } = await supabase
              .from("restaurant")
              .insert({ ...row, meal: restaurant.meal ?? null });
            if (mealError) await supabase.from("restaurant").insert(row);
          }
        }

        if (plan.activities?.length) {
          for (const activity of plan.activities) {
            await supabase.from("activity").insert({
              name: activity.name,
              description: activity.description,
              latitude: activity.latitude,
              longitude: activity.longitude,
              dailyplan_id: dailyPlanData.id,
            });
          }
        }
      }

      return NextResponse.json({ success: true, slug, provider: ai.id });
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
