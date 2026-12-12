import { type ClassValue, clsx } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

/**
 * Supabase Auth returns a 429 with a "rate limit" message when the email
 * sending quota is exceeded (e.g. too many signups / password resets in a
 * short window). Detect that case so the UI can show a friendly message
 * instead of a raw API error.
 */
export function isRateLimitError(error: unknown): boolean {
  if (!error || typeof error !== "object") return false;
  const e = error as { status?: number; code?: string; message?: string };
  if (e.status === 429) return true;
  const text = `${e.code ?? ""} ${e.message ?? ""}`.toLowerCase();
  return (
    text.includes("rate limit") ||
    text.includes("rate_limit") ||
    text.includes("too many requests")
  );
}

export const RATE_LIMIT_MESSAGE =
  "Too many email requests right now. Please wait a few minutes and try again.";
