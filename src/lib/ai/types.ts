// Shared types for the Travelify AI provider abstraction.
//
// The goal of this layer is to let the app talk to multiple AI backends
// (Google Gemini by default, OpenAI as an alternative, and more later)
// through one small, stable interface. Route handlers should depend on
// `AIProvider` only, never on a vendor SDK directly.

/** Identifier for a supported AI backend. */
export type AIProviderId = "gemini" | "openai";

/** The list of providers the UI is allowed to offer, in display order. */
export const SUPPORTED_PROVIDERS: AIProviderId[] = ["gemini", "openai"];

/** Human-friendly labels for each provider (for UI dropdowns). */
export const PROVIDER_LABELS: Record<AIProviderId, string> = {
  gemini: "Google Gemini",
  openai: "OpenAI",
};

/** Options that influence a single generation call. */
export interface GenerateOptions {
  /** Controls randomness. 0 = deterministic, 1 = creative. */
  temperature?: number;
  /** Hard cap on output tokens. */
  maxOutputTokens?: number;
  /**
   * When true, the provider is asked to return valid JSON only.
   * Providers that support a native JSON mode will use it; others fall
   * back to a strong instruction in the prompt.
   */
  json?: boolean;
  /** Optional system instruction that frames the model's behavior. */
  system?: string;
}

/** The minimal contract every provider implementation must satisfy. */
export interface AIProvider {
  /** Which backend this instance talks to. */
  readonly id: AIProviderId;
  /** The resolved model name in use (for logging / debugging). */
  readonly model: string;
  /**
   * Generate text for a single prompt and return the raw string.
   * Implementations must throw a descriptive Error on failure.
   */
  generateText(prompt: string, options?: GenerateOptions): Promise<string>;
}

/** Thrown when a provider is requested but not configured (missing key). */
export class ProviderNotConfiguredError extends Error {
  constructor(public readonly provider: AIProviderId) {
    super(
      `AI provider "${provider}" is not configured. ` +
        `Set the matching API key in your environment.`
    );
    this.name = "ProviderNotConfiguredError";
  }
}

/** Normalize an arbitrary string into a valid provider id, or null. */
export function normalizeProviderId(value: unknown): AIProviderId | null {
  if (typeof value !== "string") return null;
  const v = value.trim().toLowerCase();
  return (SUPPORTED_PROVIDERS as string[]).includes(v)
    ? (v as AIProviderId)
    : null;
}
