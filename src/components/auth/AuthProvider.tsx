"use client";

import { createContext, useContext, useEffect, useLayoutEffect, useState } from "react";

const HINT_KEY = "travelify-logged-in";
import type { User } from "@supabase/supabase-js";
import { supabase } from "@/lib/supabaseClient";

// One shared login state for the whole site. The header, footer and pages read
// it from here instead of each asking Supabase again.
// `ready` becomes true once the first check finishes; until then, show a placeholder.
type AuthState = { user: User | null; ready: boolean; displayName: string; hint: boolean };

const AuthContext = createContext<AuthState>({ user: null, ready: false, displayName: "", hint: false });

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [ready, setReady] = useState(false);
  const [displayName, setDisplayName] = useState("");
  // Last-known state from the previous visit, so the header can draw the right
  // account area before the real check finishes. Read after mount to avoid a
  // server/browser mismatch.
  const [hint, setHint] = useState(false);
  useLayoutEffect(() => {
    setHint(localStorage.getItem(HINT_KEY) === "1");
  }, []);

  useEffect(() => {
    let active = true;

    const applyUser = async (u: User | null) => {
      if (!active) return;
      setUser(u);
      setReady(true);
      try {
        if (u) localStorage.setItem(HINT_KEY, "1");
        else localStorage.removeItem(HINT_KEY);
      } catch {}
      if (!u) {
        setDisplayName("");
        return;
      }
      // Show something right away, then refine it from the profile.
      setDisplayName(u.email?.split("@")[0] ?? "");
      const { data } = await supabase
        .from("users")
        .select("first_name, full_name")
        .eq("id", u.id)
        .single();
      if (!active) return;
      setDisplayName(
        data?.first_name?.trim() ||
          data?.full_name?.trim()?.split(" ")[0] ||
          u.email?.split("@")[0] ||
          ""
      );
    };

    // getSession reads the login cookie locally, so it's instant. Protected server
    // pages still verify the user with Supabase before showing private data.
    supabase.auth.getSession().then(({ data }) => applyUser(data.session?.user ?? null));

    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      applyUser(session?.user ?? null);
    });

    return () => {
      active = false;
      listener.subscription.unsubscribe();
    };
  }, []);

  return (
    <AuthContext.Provider value={{ user, ready, displayName, hint }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
