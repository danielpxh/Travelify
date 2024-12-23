import React from "react";
import { TripDetail } from "@/components/TripDetail";
import TripNotFound from "@/components/TripNotFound";
import Header from "@/components/header/Header";
import Footer from "@/components/footer/Footer";
import { createClient } from "@supabase/supabase-js";
import { isUserAuthenticated } from "@/lib/auth";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

// Add proper type definition for the page props
type PageProps = {
  params: {
    slug: string;
  };
  searchParams: { [key: string]: string | string[] | undefined };
};

export default async function Trip({ params }: PageProps) {
  const isLoggedIn = await isUserAuthenticated();
  const { slug } = params;

  const { data: trip, error } = await supabase
    .from("trip")
    .select(
      `
      *,
      dailyplan:dailyplan (
        *,
        places:place (*),
        restaurants:restaurant (*),
        activities:activity (*)
      )
    `
    )
    .eq("slug", slug)
    .single();

  if (error) {
    console.error("Error fetching trip:", error);
    return <TripNotFound />;
  }

  return (
    <div className="flex flex-col min-h-screen">
      <main className="flex-grow">
        <Header />
        <div className="container mx-auto mt-2 px-4 py-12 md:py-16">
          {trip ? <TripDetail trip={trip} /> : <TripNotFound />}
        </div>
        <Footer isLoggedIn={isLoggedIn} />
      </main>
    </div>
  );
}
