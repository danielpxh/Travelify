import { GoogleGenerativeAI } from "@google/generative-ai";
import {
  AIProvider,
  GenerateOptions,
  ProviderNotConfiguredError,
} from "./types";

// Default model. `gemini-pro` (Gemini 1.0 Pro) is retired, so we use a
// current, broadly-available model and allow an env override so the model
// can be bumped without a code change.
const DEFAULT_GEMINI_MODEL = "gemini-3.5-flash-lite";

/** Google Gemini implementation of the AIProvider contract. */
export class GeminiProvider implements AIProvider {
  readonly id = "gemini" as const;
  readonly model: string;
  private client: GoogleGenerativeAI;

  constructor() {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) throw new ProviderNotConfiguredError("gemini");
    this.client = new GoogleGenerativeAI(apiKey);
    this.model = process.env.GEMINI_MODEL?.trim() || DEFAULT_GEMINI_MODEL;
  }

  async generateText(
    prompt: string,
    options: GenerateOptions = {}
  ): Promise<string> {
    const model = this.client.getGenerativeModel({
      model: this.model,
      systemInstruction: options.system,
      generationConfig: {
        temperature: options.temperature ?? 0.7,
        maxOutputTokens: options.maxOutputTokens ?? 2048,
        // Native JSON mode when the caller asks for structured output.
        ...(options.json
          ? { responseMimeType: "application/json" as const }
          : {}),
      },
    });

    const result = await model.generateContent(prompt);
    const text = result.response.text();
    if (!text) throw new Error("Gemini returned an empty response");
    return text;
  }
}
