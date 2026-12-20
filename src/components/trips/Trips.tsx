"use client";

import { supabase } from "@/lib/supabaseClient";
import { useRouter } from "next/navigation";
import React, { useState, useEffect } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import TripsList from "@/components/TripsList";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectTrigger,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";
import { Loader2 } from "lucide-react";

export default function Trips() {
  const [trips, setTrips] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("asc");
  const [sortCriteria, setSortCriteria] = useState<string>("created_at");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const router = useRouter();

  useEffect(() => {
    async function getTrips() {
      try {
        // Get current user
        const {
          data: { user },
        } = await supabase.auth.getUser();
        console.log("Current user:", user?.email); // Debug log

        if (!user) {
          router.push("/login");
          return;
        }

        if (user?.email) {
          // Fetch trips for the user
          const { data, error } = await supabase
            .from("trip")
            .select("*")
            .eq("email", user.email)
            .order(sortCriteria, { ascending: sortOrder === "asc" });

          if (error) {
            console.error("Error fetching trips:", error);
            throw error;
          }

          console.log("Fetched trips:", data); // Debug log
          setTrips(data || []);
        }
      } catch (error) {
        console.error("Error:", error);
      } finally {
        setLoading(false);
      }
    }

    getTrips();
  }, [router, sortOrder, sortCriteria]);

  const handleSortCriteriaChange = (value: string) => {
    setSortCriteria(value);
  };

  const handleSortOrderChange = (value: "asc" | "desc") => {
    setSortOrder(value);
  };

  const handleSearchChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(event.target.value);
  };

  const filteredTrips = trips.filter((trip) =>
    trip.name?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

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
              <SelectTrigger className="w-48">Sort By</SelectTrigger>
              <SelectContent>
                <SelectItem value="created_at">Date</SelectItem>
                <SelectItem value="name">Alphabetically</SelectItem>
              </SelectContent>
            </Select>
            <Select value={sortOrder} onValueChange={handleSortOrderChange}>
              <SelectTrigger className="w-48">Sort Order</SelectTrigger>
              <SelectContent>
                <SelectItem value="asc">Ascending</SelectItem>
                <SelectItem value="desc">Descending</SelectItem>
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
