"use client";

import { isUserAuthenticated } from "@/lib/auth";
import React, { useState, useEffect } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import TripsList from "@/components/TripsList";
import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

export default function Trips() {
  const [trips, setTrips] = useState<any[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  useEffect(() => {
    async function fetchTrips() {
      const { data, error } = await supabase.from("trip").select("*");
      if (error) {
        setError("Error fetching trips: " + error.message);
      } else {
        setTrips(data);
      }
    }

    async function checkAuth() {
      const authenticated = await isUserAuthenticated();
      setIsLoggedIn(authenticated);
    }

    fetchTrips();
    checkAuth();
  }, []);

  if (error) {
    console.error("Error fetching trips:", error);
    return <div>Error loading trips</div>;
  }

  return (
    <div className="container mx-auto mb-48 px-4 py-12 md:py-16">
      <Card>
        <CardHeader>
          <CardTitle>Your trips</CardTitle>
          <CardDescription>Itineraries you planned.</CardDescription>
        </CardHeader>
        <CardContent>
          {trips && trips.length > 0 ? (
            <TripsList trips={trips} />
          ) : (
            <p>You haven&apos;t planned any trips yet on Travelify.</p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
