import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
// New publishable key scheme, with fallback to the legacy anon key.
const supabasePublishableKey = (process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY)!;

const supabase = createClient(supabaseUrl, supabasePublishableKey);

// Login-check cache. A successful result is reused for AUTH_CACHE_TTL_MS, then
// checked again. Logged-out and failed results are never kept.
const AUTH_CACHE_TTL_MS = 60_000;
let authCache: { promise: Promise<boolean>; expiresAt: number } | null = null;

// Clear the cache whenever Supabase reports a sign-in, sign-out or token change.
supabase.auth.onAuthStateChange(() => {
  authCache = null;
});

// Shares one in-flight check across Header, Footer and each page, so a page
// navigation does not repeat the Supabase round trips.
export function isUserAuthenticated(): Promise<boolean> {
  if (authCache && Date.now() < authCache.expiresAt) {
    return authCache.promise;
  }

  const promise = checkUserAuthenticated().then((isLoggedIn) => {
    // Do not keep a logged-out or failed result; check again next time.
    if (!isLoggedIn && authCache?.promise === promise) {
      authCache = null;
    }
    return isLoggedIn;
  });

  authCache = { promise, expiresAt: Date.now() + AUTH_CACHE_TTL_MS };
  return promise;
}

async function checkUserAuthenticated(): Promise<boolean> {
  try {
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return false;
    }

    // Check if the user exists in the users table
    const { data, error } = await supabase
      .from("users")
      .select("id")
      .eq("id", user.id)
      .single();

    if (error || !data) {
      console.error("Error checking user in database:", error);
      return false;
    }

    return true;
  } catch (error) {
    console.error("Error checking authentication:", error);
    return false;
  }
}

export async function getCurrentUser() {
  try {
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return null;
    }

    // Fetch user data from the users table
    const { data, error } = await supabase
      .from("users")
      .select("*")
      .eq("id", user.id)
      .single();

    if (error || !data) {
      console.error("Error fetching user data:", error);
      return null;
    }

    return data;
  } catch (error) {
    console.error("Error getting current user:", error);
    return null;
  }
}

export async function resetPassword(email: string, newPassword: string) {
  try {
    const { data, error } = await supabase.auth.updateUser({
      email: email,
      password: newPassword,
    })

    if (error) throw error

    return { success: true }
  } catch (error) {
    console.error("Error resetting password:", error)
    return { success: false, error: (error as Error).message }
  }
}
