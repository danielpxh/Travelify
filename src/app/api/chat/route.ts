import { NextRequest, NextResponse } from "next/server";
import { getAIProvider } from "@/lib/ai";
import { stripMarkdown } from "@/lib/text";

// Travelify's in-app assistant. Replaces the retired Dialogflow chat and runs
// on the same provider abstraction as the rest of the app (Gemini by default,
// OpenAI optional). Accepts the running conversation so replies have context.

interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

const SYSTEM_PROMPT = `You are Travelify Chatbot, a quick helper for the Travelify app and short travel questions about Malaysia. Keep replies under 100 words and in plain text with no markdown symbols such as ** or #. For detailed destination guides, point users to the Tips page; for full itineraries, point them to the Planner.
- Only help with travel within Malaysia and the Travelify app. If a question is about another country or a place outside Malaysia, politely say you only cover Malaysia and suggest a Malaysian alternative. Help users with trip ideas, destinations, food, budgeting, culture, and how to use the app (the Planner builds full itineraries; the Tips page gives destination advice).
- Specialize in Malaysian travel but still answer general travel questions helpfully.
- Keep replies concise, warm, and practical. Use short paragraphs or bullet points. Give prices in MYR where relevant.
- If asked something unrelated to travel or the app, gently steer back to how you can help with their trip.`;

// Turn the conversation into a single prompt the provider layer can send.
function buildPrompt(history: ChatMessage[], latest: string): string {
  const transcript = history
    .map((m) => `${m.role === "user" ? "User" : "Assistant"}: ${m.content}`)
    .join("\n");
  return `${transcript ? transcript + "\n" : ""}User: ${latest}\nAssistant:`;
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { message, history, provider } = body as {
      message?: string;
      history?: ChatMessage[];
      provider?: string;
    };

    if (!message || typeof message !== "string") {
      return NextResponse.json(
        { error: "A message is required" },
        { status: 400 }
      );
    }

    // Keep only the last few turns to bound token usage.
    const recent = Array.isArray(history) ? history.slice(-8) : [];

    const ai = getAIProvider(provider);
    const reply = await ai.generateText(buildPrompt(recent, message), {
      temperature: 0.7,
      maxOutputTokens: 250,
      system: SYSTEM_PROMPT,
    });

    return NextResponse.json({
      response: stripMarkdown(reply),
      provider: ai.id,
      model: ai.model,
    });
  } catch (error: any) {
    console.error("Chat error:", error);
    return NextResponse.json(
      { error: error?.message || "Failed to get a response" },
      { status: 500 }
    );
  }
}
