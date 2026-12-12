import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
// New publishable key scheme, with fallback to the legacy anon key.
const supabasePublishableKey = (process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY)!;

const supabase = createClient(supabaseUrl, supabasePublishableKey);

export async function isUserAuthenticated() {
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
export async function getTripsByEmail(email: string) {
    try {
        const { data, error } = await supabase
            .from("trip")
            .select("*")
            .eq("email", email);

        if (error) {
            console.error("Error fetching trips:", error);
            return [];
        }

        return data;
    } catch (error) {
        console.error("Error fetching trips:", error);
        return [];
    }
}