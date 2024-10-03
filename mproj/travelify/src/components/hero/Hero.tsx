import Link from 'next/link'
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { ArrowRight, Globe, Map, Star, Users, Zap } from "lucide-react"
import React from 'react';

export default function Hero() {
    return (
        <>
            {/* Hero Section */}
            <section className="bg-zinc-900 py-20">
                <div className="container mx-auto px-4 text-center">
                    <h1 className="text-4xl text-white font-bold tracking-tight sm:text-6xl mb-6">
                        Plan Your Dream Trip with AI
                    </h1>
                    <p className="text-xl text-white mb-8 max-w-2xl mx-auto">
                        Travelify is your AI-powered travel assistant, helping you create unforgettable journeys with personalized recommendations and smart planning.
                    </p>
                    <Button asChild size="lg" variant="secondary">
                        <Link href="/SearchInterface">Start Planning</Link>
                    </Button>
                </div>
            </section>

            {/* Features Section */}
            <section className="py-16 bg-muted">
                <div className="container mx-auto px-4">
                    <h2 className="text-3xl font-bold text-center mb-12">Why Choose Travelify?</h2>
                    <div className="grid gap-8 md:grid-cols-3">
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center">
                                    <Map className="mr-2 h-5 w-5" /> Personalized Itineraries
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                Get custom travel plans tailored to your preferences and interests, ensuring every moment of your trip is exactly how you imagined.
                            </CardContent>
                        </Card>
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center">
                                    <Star className="mr-2 h-5 w-5" /> Smart Recommendations
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                Discover hidden gems and popular attractions with AI-powered suggestions that match your travel style and budget.
                            </CardContent>
                        </Card>
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center">
                                    <Zap className="mr-2 h-5 w-5" /> Real-time Assistance
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                Get instant answers to your travel questions and on-the-go support, making your journey smooth and worry-free.
                            </CardContent>
                        </Card>
                    </div>
                </div>
            </section>

            {/* How It Works Section */}
            <section className="py-16">
                <div className="container mx-auto px-4">
                    <h2 className="text-3xl font-bold text-center mb-12">How Travelify Works</h2>
                    <div className="grid gap-8 md:grid-cols-4">
                        {[
                            { title: "Tell Us Your Preferences", icon: Users, description: "Share your travel style, interests, and must-see destinations." },
                            { title: "AI Generates Your Plan", icon: Globe, description: "Our AI creates a personalized itinerary based on your input." },
                            { title: "Customize Your Trip", icon: Map, description: "Fine-tune your plan with our easy-to-use interface." },
                            { title: "Enjoy Your Journey", icon: Star, description: "Experience a perfectly tailored trip with on-the-go support." }
                        ].map((step, index) => (
                            <div key={index} className="flex flex-col items-center text-center">
                                <div className="bg-primary dark:bg-primary-foreground text-primary-foreground dark:text-primary rounded-full p-3 mb-4">
                                    <step.icon className="h-6 w-6" />
                                </div>
                                <h3 className="text-xl font-semibold mb-2">{step.title}</h3>
                                <p className="text-muted-foreground">{step.description}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* CTA Section */}
            <section className="py-16 bg-zinc-900 text-white">
                <div className="container mx-auto px-4 text-center">
                    <h2 className="text-3xl font-bold mb-6">Ready to Start Your Adventure?</h2>
                    <p className="text-xl mb-8 max-w-2xl mx-auto">
                        Join thousands of happy travelers who have discovered the ease of planning with Travelify.
                    </p>
                    <Button asChild size="lg" variant="secondary">
                        <Link href="/signup">Sign Up for Free <ArrowRight className="ml-2 h-4 w-4" /></Link>
                    </Button>
                </div>
            </section>
        </>
    );
}