// lib/supabase-admin.ts
import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseServiceKey = process.env.NEXT_PUBLIC_SUPABASE_SERVICE_ROLE_KEY;

// Debug logging (remove in production)
console.log("URL defined:", !!supabaseUrl);
console.log("Service key defined:", !!supabaseServiceKey);

if (!supabaseUrl) {
  throw new Error("NEXT_PUBLIC_SUPABASE_URL is not defined");
}

if (!supabaseServiceKey) {
  throw new Error("NEXT_PUBLIC_SUPABASE_SERVICE_ROLE_KEY is not defined");
}

export const supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false,
  },
});
