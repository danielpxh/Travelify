// Public entry point for Travelify's AI layer.
//
// Usage from a route handler:
//
//   import { getAIProvider } from "@/lib/ai";
//   const ai = getAIProvider(body.provider);          // body.provider is optional
//   const text = await ai.generateText(prompt, { json: true });
//
// Provider selection order:
//   1. The explicit `requested` provider (e.g. the user's choice), if valid & configured.
//   2. The AI_DEFAULT_PROVIDER env value, if valid & configured.
//   3. Gemini (the product default), if configured.
//   4. Any other configured provider as a last resort.

import { GeminiProvider } from "./gemini";
import { OpenAIProvider } from "./openai";
import {
  AIProvider,
  AIProviderId,
  ProviderNotConfiguredError,
  SUPPORTED_PROVIDERS,
  normalizeProviderId,
} from "./types";

export * from "./types";

/** The product default provider when nothing else is specified. */
export const DEFAULT_PROVIDER: AIProviderId = "gemini";

function instantiate(id: AIProviderId): AIProvider {
  switch (id) {
    case "gemini":
      return new GeminiProvider();
    case "openai":
      return new OpenAIProvider();
    default:
      // Exhaustiveness guard: if a new id is added to the union without a
      // case here, TypeScript will flag it.
      throw new ProviderNotConfiguredError(id);
  }
}

/** True if the given provider has the credentials it needs. */
export function isProviderConfigured(id: AIProviderId): boolean {
  try {
    instantiate(id);
    return true;
  } catch {
    return false;
  }
}

/** The providers that are actually usable right now (have keys set). */
export function getConfiguredProviders(): AIProviderId[] {
  return SUPPORTED_PROVIDERS.filter(isProviderConfigured);
}

/**
 * Resolve the provider to use. `requested` is an optional user/UI choice.
 * Falls back through env default -> Gemini -> any configured provider.
 * Throws only if no provider is configured at all.
 */
export function getAIProvider(requested?: unknown): AIProvider {
  const candidates: AIProviderId[] = [];

  const requestedId = normalizeProviderId(requested);
  if (requestedId) candidates.push(requestedId);

  const envDefault = normalizeProviderId(process.env.AI_DEFAULT_PROVIDER);
  if (envDefault) candidates.push(envDefault);

  candidates.push(DEFAULT_PROVIDER);

  // De-duplicate while preserving order.
  const ordered = [...new Set(candidates)];

  for (const id of ordered) {
    try {
      return instantiate(id);
    } catch {
      // not configured; try the next candidate
    }
  }

  // Last resort: any configured provider at all.
  const configured = getConfiguredProviders();
  if (configured.length > 0) return instantiate(configured[0]);

  throw new Error(
    "No AI provider is configured. Set GEMINI_API_KEY (default) or OPENAI_API_KEY."
  );
}
