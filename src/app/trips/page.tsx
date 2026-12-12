import React from "react";
import TripsPage from "@/components/trips/Trips";
import NavigationBar from "@/components/header/Header";
import Footer from "@/components/footer/Footer";

export default function ShowTrips() {
  return (
    <>
      <div className="flex flex-col min-h-screen">
        <main className="flex-grow">
          <NavigationBar />
          <div className="container mx-auto mb-5 px-4">
            <TripsPage />
          </div>
          <Footer isLoggedIn={false} />
        </main>
      </div>
    </>
  );
}
