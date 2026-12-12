"use client"

import Link from 'next/link'
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { ArrowRight, Globe, Map, Star, Users, Zap } from "lucide-react"
import React, { useState, useEffect } from 'react';
import { isUserAuthenticated } from "@/lib/auth";
import { User } from "@supabase/supabase-js";
import { createClientComponentClient } from "@supabase/auth-helpers-nextjs";

export default function Hero() {
    const [isLoggedIn, setIsLoggedIn] = useState(false);
    const [user, setUser] = useState<User | null>(null)
    const supabase = createClientComponentClient()

    useEffect(() => {
        async function checkAuth() {
            const authenticated = await isUserAuthenticated();
            setIsLoggedIn(authenticated);
        }
        checkAuth();

        const getUser = async () => {
            const {
                data: { user },
            } = await supabase.auth.getUser();
            setUser(user);
        };
        getUser();

        const { data: authListener } = supabase.auth.onAuthStateChange(
            (_event, session) => {
                setIsLoggedIn(!!session?.user);
            }
        );

        return () => {
            authListener.subscription.unsubscribe();
        };
    }, [supabase]);

    return (
        <>
            {/* Hero Section */}
            <section className="relative overflow-hidden bg-gradient-to-br from-orange-500 via-rose-500 to-violet-600 py-24">
                {/* Decorative blobs for a lively, travel feel */}
                <div className="pointer-events-none absolute -top-20 -left-20 h-72 w-72 rounded-full bg-amber-300/30 blur-3xl" />
                <div className="pointer-events-none absolute -bottom-24 -right-16 h-80 w-80 rounded-full bg-teal-300/30 blur-3xl" />
                <div className="relative container mx-auto px-4 text-center">
                    <span className="mb-6 inline-flex items-center gap-2 rounded-full bg-white/20 px-4 py-1.5 text-sm font-medium text-white backdrop-blur">
                        <Zap className="h-4 w-4" /> AI-powered trip planning
                    </span>
                    <h1 className="text-4xl font-extrabold tracking-tight text-white drop-shadow-sm sm:text-6xl mb-6">
                        Plan Your Dream Trip with AI
                    </h1>
                    <p className="text-xl text-white/90 mb-8 max-w-2xl mx-auto">
                        Travelify is your AI-powered travel assistant, helping you create unforgettable journeys with personalized recommendations and smart planning.
                    </p>
                    <Button
                        asChild
                        size="lg"
                        className="bg-white text-rose-600 hover:bg-white/90 shadow-lg"
                    >
                        <Link href={isLoggedIn ? "/plan" : "/login"}>
                            Start Planning <ArrowRight className="ml-2 h-4 w-4" />
                        </Link>
                    </Button>
                </div>
            </section>

            {/* Features Section */}
            <section className="py-16 bg-muted">
                <div className="container mx-auto px-4">
                    <h2 className="text-3xl font-bold text-center mb-12">Why Choose Travelify?</h2>
                    <div className="grid gap-8 md:grid-cols-3">
                        {[
                            { icon: Map, title: "Personalized Itineraries", color: "from-orange-400 to-rose-500", body: "Get custom travel plans tailored to your preferences and interests, ensuring every moment of your trip is exactly how you imagined." },
                            { icon: Star, title: "Smart Recommendations", color: "from-violet-500 to-fuchsia-500", body: "Discover hidden gems and popular attractions with AI-powered suggestions that match your travel style and budget." },
                            { icon: Zap, title: "Real-time Assistance", color: "from-teal-400 to-sky-500", body: "Get instant answers to your travel questions and on-the-go support, making your journey smooth and worry-free." },
                        ].map((f) => (
                            <Card key={f.title} className="border-t-4 border-t-transparent transition-shadow hover:shadow-lg [border-image:linear-gradient(to_right,hsl(var(--accent)),hsl(var(--primary)))_1]">
                                <CardHeader>
                                    <div className={`mb-3 inline-flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br ${f.color} text-white shadow`}>
                                        <f.icon className="h-5 w-5" />
                                    </div>
                                    <CardTitle>{f.title}</CardTitle>
                                </CardHeader>
                                <CardContent className="text-muted-foreground">{f.body}</CardContent>
                            </Card>
                        ))}
                    </div>
                </div>
            </section>

            {/* How It Works Section */}
            <section className="py-16">
                <div className="container mx-auto px-4">
                    <h2 className="text-3xl font-bold text-center mb-12">How Travelify Works</h2>
                    <div className="grid gap-8 md:grid-cols-4">
                        {[
                            { title: "Tell Us Your Preferences", icon: Users, description: "Share your travel style, interests, and must-see destinations.", color: "from-orange-400 to-amber-500" },
                            { title: "AI Generates Your Plan", icon: Globe, description: "Our AI creates a personalized itinerary based on your input.", color: "from-rose-400 to-pink-500" },
                            { title: "Customize Your Trip", icon: Map, description: "Fine-tune your plan with our easy-to-use interface.", color: "from-violet-400 to-indigo-500" },
                            { title: "Enjoy Your Journey", icon: Star, description: "Experience a perfectly tailored trip with on-the-go support.", color: "from-teal-400 to-emerald-500" }
                        ].map((step, index) => (
                            <div key={index} className="flex flex-col items-center text-center">
                                <div className={`mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br ${step.color} text-white shadow-md`}>
                                    <step.icon className="h-6 w-6" />
                                </div>
                                <div className="mb-2 flex items-center gap-2">
                                    <span className="text-sm font-bold text-accent">{index + 1})</span>
                                    <h3 className="text-xl font-semibold">{step.title}</h3>
                                </div>
                                <p className="text-muted-foreground">{step.description}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* CTA Section */}
            <section className="relative overflow-hidden bg-gradient-to-r from-violet-600 via-rose-500 to-orange-500 py-16 text-white">
                <div className="pointer-events-none absolute inset-0 opacity-20 [background-image:radial-gradient(circle_at_20%_30%,white_1px,transparent_1px)] [background-size:28px_28px]" />
                <div className="relative container mx-auto px-4 text-center">
                    <h2 className="text-3xl font-bold mb-6">Ready to Start Your Adventure?</h2>
                    <p className="text-xl text-white/90 mb-8 max-w-2xl mx-auto">
                        Join thousands of happy travelers who have discovered the ease of planning with Travelify.
                    </p>
                    <Button
                        asChild
                        size="lg"
                        className="bg-white text-rose-600 hover:bg-white/90 shadow-lg"
                    >
                        <Link href={isLoggedIn ? "/plan" : "/signup"}>
                            Plan Your Travel Now <ArrowRight className="ml-2 h-4 w-4" />
                        </Link>
                    </Button>
                </div>
            </section>
        </>
    );
}