// lib/supabase-admin.ts
//
// Server-only Supabase client using the service-role key. This key bypasses
// Row Level Security, so it must NEVER reach the browser. Read it from a
// server-only variable (no NEXT_PUBLIC_ prefix).
import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;

// Prefer the server-only variable. Fall back to the old NEXT_PUBLIC_ name so
// existing setups keep working, but that name is deprecated because it exposes
// the key to the client bundle. Migrate to SUPABASE_SERVICE_ROLE_KEY.
const supabaseServiceKey =
  process.env.SUPABASE_SERVICE_ROLE_KEY ||
  process.env.NEXT_PUBLIC_SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl) {
  throw new Error("NEXT_PUBLIC_SUPABASE_URL is not defined");
}

if (!supabaseServiceKey) {
  throw new Error(
    "SUPABASE_SERVICE_ROLE_KEY is not defined (server-only service role key)"
  );
}

export const supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false,
  },
});
