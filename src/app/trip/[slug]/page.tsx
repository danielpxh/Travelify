import { redirect } from "next/navigation";
import { createServerComponentClient } from "@supabase/auth-helpers-nextjs";
import { cookies } from "next/headers";
import { TripDetail } from "@/components/TripDetail";
import TripNotFound from "@/components/TripNotFound";
import Header from "@/components/header/Header";
import Footer from "@/components/footer/Footer";

const Trip = async ({ params }: { params: Promise<{ slug: string }> }) => {
  const { slug } = await params;

  const supabase = createServerComponentClient({ cookies });

  const {
    data: { session },
  } = await supabase.auth.getSession();

  if (!session) {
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
    .eq("email", session.user.email)
    .single();

  if (error || !trip) {
    console.error("Error fetching trip:", error);
    return <TripNotFound />;
  }

  return (
    <div className="flex flex-col min-h-screen">
      <main className="flex-grow">
        <Header />
        <div className="container mx-auto mt-2 px-4 py-12 md:py-16">
          <TripDetail trip={trip} />
        </div>
        <Footer isLoggedIn={true} />
      </main>
    </div>
  );
};

export default Trip;
