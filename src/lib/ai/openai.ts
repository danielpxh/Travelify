import OpenAI from "openai";
import {
  AIProvider,
  GenerateOptions,
  ProviderNotConfiguredError,
} from "./types";

// Default model, overridable via env so it can be bumped without code changes.
const DEFAULT_OPENAI_MODEL = "gpt-4o-mini";

/** OpenAI implementation of the AIProvider contract (openai SDK v4). */
export class OpenAIProvider implements AIProvider {
  readonly id = "openai" as const;
  readonly model: string;
  private client: OpenAI;

  constructor() {
    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) throw new ProviderNotConfiguredError("openai");
    this.client = new OpenAI({ apiKey });
    this.model = process.env.OPENAI_MODEL?.trim() || DEFAULT_OPENAI_MODEL;
  }

  async generateText(
    prompt: string,
    options: GenerateOptions = {}
  ): Promise<string> {
    const messages: OpenAI.Chat.ChatCompletionMessageParam[] = [];
    if (options.system) {
      messages.push({ role: "system", content: options.system });
    }
    messages.push({ role: "user", content: prompt });

    const completion = await this.client.chat.completions.create({
      model: this.model,
      messages,
      temperature: options.temperature ?? 0.7,
      max_tokens: options.maxOutputTokens ?? 2048,
      ...(options.json
        ? { response_format: { type: "json_object" as const } }
        : {}),
    });

    const text = completion.choices[0]?.message?.content ?? "";
    if (!text) throw new Error("OpenAI returned an empty response");
    return text;
  }
}
