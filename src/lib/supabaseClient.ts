import { createBrowserClient } from "@supabase/ssr";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;

// New Supabase key scheme: the publishable key (sb_publishable_...) replaces
// the legacy anon key. Prefer the new variable, fall back to the old name.
const supabasePublishableKey =
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabasePublishableKey) {
  throw new Error(
    "Supabase URL and publishable key must be provided " +
      "(NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY)"
  );
}

export const supabase = createBrowserClient(supabaseUrl, supabasePublishableKey);
