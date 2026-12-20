import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { TripDetail } from "@/components/TripDetail";
import TripNotFound from "@/components/TripNotFound";

const Trip = async ({ params }: { params: Promise<{ slug: string }> }) => {
  const { slug } = await params;

  const supabase = await createSupabaseServerClient();

  // getUser checks the session with Supabase, unlike getSession, which trusts the cookie.
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return redirect("/login");
  }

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
    .eq("email", user.email)
    .single();

  if (error || !trip) {
    console.error("Error fetching trip:", error);
    return <TripNotFound />;
  }

  return (
    <div className="flex flex-col flex-grow">
      <main className="flex-grow">
        <div className="container mx-auto mt-2 px-4 py-12 md:py-16">
          <TripDetail trip={trip} />
        </div>
      </main>
    </div>
  );
};

export default Trip;
