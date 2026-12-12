// lib/supabase-admin.ts
//
// Server-only Supabase client using the service-role key. This key bypasses
// Row Level Security, so it must NEVER reach the browser. Read it from a
// server-only variable (no NEXT_PUBLIC_ prefix).
//
// The client is created lazily so that importing this module does not crash
// the build or unrelated pages when the key is absent. The error is only
// raised if admin access is actually used without a configured key.
import { createClient, SupabaseClient } from "@supabase/supabase-js";

let cached: SupabaseClient | null = null;

function createAdminClient(): SupabaseClient {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;

  // New Supabase key scheme: the secret key (sb_secret_...) replaces the legacy
  // service_role key. Prefer the new variable, then the legacy names. All of
  // these are server-only and must never be prefixed with NEXT_PUBLIC_.
  const supabaseSecretKey =
    process.env.SUPABASE_SECRET_KEY ||
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_SERVICE_ROLE_KEY;

  if (!supabaseUrl) {
    throw new Error("NEXT_PUBLIC_SUPABASE_URL is not defined");
  }
  if (!supabaseSecretKey) {
    throw new Error(
      "SUPABASE_SECRET_KEY is not defined (server-only Supabase secret key)"
    );
  }

  return createClient(supabaseUrl, supabaseSecretKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
}

/**
 * Proxy that builds the real admin client on first property access. Lets
 * modules `import { supabaseAdmin }` safely; the key is only required when a
 * method is actually called.
 */
export const supabaseAdmin: SupabaseClient = new Proxy(
  {} as SupabaseClient,
  {
    get(_target, prop, receiver) {
      if (!cached) cached = createAdminClient();
      return Reflect.get(cached, prop, receiver);
    },
  }
);
