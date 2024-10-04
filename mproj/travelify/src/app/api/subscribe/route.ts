import { createRouteHandlerClient } from "@supabase/auth-helpers-nextjs";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";

export async function POST(request: Request) {
  console.log("POST request received"); // Log for debugging
  const { email } = await request.json();
  console.log("Email to subscribe:", email); // Log the received email

  // Create a Supabase client
  const supabase = createRouteHandlerClient({ cookies });

  try {
    // Insert the email into the 'newsletter_subscribers' table
    const { error } = await supabase
      .from("newsletter_subscribers")
      .insert({ email });

    if (error) throw error;

    return NextResponse.json(
      { message: "Subscribed successfully" },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error subscribing to newsletter:", error);
    return NextResponse.json({ error: "Failed to subscribe" }, { status: 500 });
  }
}
