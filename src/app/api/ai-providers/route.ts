import { NextResponse } from "next/server";
import {
  DEFAULT_PROVIDER,
  getConfiguredProviders,
  PROVIDER_LABELS,
  SUPPORTED_PROVIDERS,
  normalizeProviderId,
} from "@/lib/ai";

// Lists the AI providers the UI can offer. The client uses this to populate
// a provider picker and to know which one is the default (Gemini unless
// overridden by AI_DEFAULT_PROVIDER).
export async function GET() {
  const configured = getConfiguredProviders();
  const envDefault = normalizeProviderId(process.env.AI_DEFAULT_PROVIDER);

  // Effective default: env override if it's configured, else Gemini if
  // configured, else the first configured provider.
  const defaultProvider =
    (envDefault && configured.includes(envDefault) && envDefault) ||
    (configured.includes(DEFAULT_PROVIDER) ? DEFAULT_PROVIDER : configured[0]) ||
    DEFAULT_PROVIDER;

  return NextResponse.json({
    defaultProvider,
    providers: SUPPORTED_PROVIDERS.map((id) => ({
      id,
      label: PROVIDER_LABELS[id],
      configured: configured.includes(id),
    })),
  });
}
