import React from "react";
import TripsPage from "@/components/trips/Trips";

export default function ShowTrips() {
  return (
    <>
      <div className="flex flex-col flex-grow">
        <main className="flex-grow">
          <div className="container mx-auto mb-5 px-4">
            <TripsPage />
          </div>
        </main>
      </div>
    </>
  );
}
