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
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select, SelectTrigger, SelectContent, SelectItem } from "@/components/ui/select";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

export default function Trips() {
  const [trips, setTrips] = useState<any[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("asc");
  const [sortCriteria, setSortCriteria] = useState<string>("created_at");
  const [searchQuery, setSearchQuery] = useState<string>("");

  useEffect(() => {
    async function fetchTrips() {
      if (!userEmail) return;

      const { data, error } = await supabase
        .from("trip")
        .select("*")
        .eq("email", userEmail)
        .order(sortCriteria, { ascending: sortOrder === "asc" });
      if (error) {
        setError("Error fetching trips: " + error.message);
      } else {
        setTrips(data);
      }
    }

    async function checkAuth() {
      const authenticated = await isUserAuthenticated();
      setIsLoggedIn(authenticated);
      if (authenticated) {
        const { data: { user } } = await supabase.auth.getUser();
        setUserEmail(user?.email || null);
      }
    }

    checkAuth();
  }, [sortOrder, sortCriteria, userEmail]);

  useEffect(() => {
    async function fetchTrips() {
      if (!userEmail) return;

      const { data, error } = await supabase
        .from("trip")
        .select("*")
        .eq("email", userEmail)
        .order(sortCriteria, { ascending: sortOrder === "asc" });
      if (error) {
        setError("Error fetching trips: " + error.message);
      } else {
        setTrips(data || []);
      }
    }

    async function checkAuth() {
      const authenticated = await isUserAuthenticated();
      setIsLoggedIn(authenticated);
      if (authenticated) {
        const { data: { user } } = await supabase.auth.getUser();
        setUserEmail(user?.email || null);
      }
    }

    checkAuth();
    fetchTrips();
  }, [sortOrder, sortCriteria, userEmail]);

  if (error) {
    console.error("Error fetching trips:", error);
    return <div>Error loading trips</div>;
  }

  const handleSortOrderChange = () => {
    setSortOrder((prevOrder) => (prevOrder === "asc" ? "desc" : "asc"));
  };

  const handleSortCriteriaChange = (value: string) => {
    setSortCriteria(value);
  };

  const handleSearchChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(event.target.value);
  };

  const filteredTrips = trips.filter((trip) =>
    trip.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="container mx-auto mb-48 px-4 py-12 md:py-16">
      <Card>
        <CardHeader>
          <CardTitle>Your trips</CardTitle>
          <CardDescription>Itineraries you planned.</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex justify-between items-center mb-4">
            <Input
              type="text"
              placeholder="Search trips"
              value={searchQuery}
              onChange={handleSearchChange}
              className="flex-grow mr-4"
            />
            <Select
              value={sortCriteria}
              onValueChange={handleSortCriteriaChange}
            >
              <SelectTrigger className="w-48">
                <option>Sort By</option>
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="created_at">Date</SelectItem>
                <SelectItem value="name">Alphabetically</SelectItem>
              </SelectContent>
            </Select>
          </div>
          {filteredTrips && filteredTrips.length > 0 ? (
            <TripsList trips={filteredTrips} />
          ) : (
            <p>You haven&apos;t planned any trips yet on Travelify.</p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
