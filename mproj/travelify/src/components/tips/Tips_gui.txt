import React, { useState } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import Image from "next/image";

const popularDestinations = [
  {
    name: "Kuala Lumpur",
    description: "Modern city with iconic Petronas Towers",
    image: "/api/placeholder/400/250",
  },
  {
    name: "Penang",
    description: "UNESCO heritage site with amazing street food",
    image: "/api/placeholder/400/250",
  },
  {
    name: "Langkawi",
    description: "Beautiful islands with duty-free shopping",
    image: "/api/placeholder/400/250",
  },
];

const categories = [
  {
    title: "Local Food",
    description: "Must-try Malaysian dishes and where to find them",
    tips: [
      "Try Nasi Lemak for breakfast",
      "Visit Jalan Alor for street food",
      "Experience Penang Laksa",
    ],
  },
  {
    title: "Cultural Sites",
    description: "Historical and cultural attractions",
    tips: [
      "Visit Batu Caves",
      "Explore Malacca's Jonker Street",
      "Tour the National Mosque",
    ],
  },
  {
    title: "Shopping",
    description: "Best places for retail therapy",
    tips: [
      "KLCC for luxury brands",
      "Central Market for souvenirs",
      "Pavilion KL for mixed retail",
    ],
  },
];

const TravelTips = () => {
  const [query, setQuery] = useState("");
  const [aiResponse, setAiResponse] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) {
      toast({
        title: "Error",
        description: "Please enter your travel question",
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);
    try {
      const response = await fetch("/api/generate-tips", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: query }),
      });

      if (!response.ok) throw new Error("Failed to generate tip");

      const data = await response.json();
      setAiResponse(data.text);
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to generate travel tip. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            Malaysia Travel Guide
          </h1>
          <p className="text-xl text-gray-600">
            Discover the best of Malaysia with personalized AI-powered travel
            tips
          </p>
        </div>

        {/* AI Query Section */}
        <Card className="mb-12">
          <CardHeader>
            <CardTitle>Ask Your Travel Question</CardTitle>
            <CardDescription>
              Get personalized recommendations for your Malaysia trip
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <Input
                placeholder="E.g., What are the must-visit places in Kuala Lumpur?"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="text-lg"
              />
              <Button type="submit" className="w-full" disabled={isLoading}>
                {isLoading
                  ? "Getting recommendations..."
                  : "Get Personalized Tips"}
              </Button>
            </form>
            {aiResponse && (
              <div className="mt-6 p-6 bg-white rounded-lg shadow-sm border">
                <p className="text-gray-700 whitespace-pre-line">
                  {aiResponse}
                </p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Popular Destinations */}
        <div className="mb-12">
          <h2 className="text-2xl font-bold mb-6">Popular Destinations</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {popularDestinations.map((destination, index) => (
              <Card key={index} className="overflow-hidden">
                <Image
                  src={destination.image}
                  alt={destination.name}
                  width={400}
                  height={250}
                  className="w-full h-48 object-cover"
                />
                <CardContent className="p-4">
                  <h3 className="font-bold text-xl mb-2">{destination.name}</h3>
                  <p className="text-gray-600">{destination.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        {/* Travel Categories */}
        <div className="mb-12">
          <h2 className="text-2xl font-bold mb-6">Travel Categories</h2>
          <Tabs defaultValue="Local Food" className="w-full">
            <TabsList className="mb-6">
              {categories.map((category, index) => (
                <TabsTrigger key={index} value={category.title}>
                  {category.title}
                </TabsTrigger>
              ))}
            </TabsList>
            {categories.map((category, index) => (
              <TabsContent key={index} value={category.title}>
                <Card>
                  <CardHeader>
                    <CardTitle>{category.title}</CardTitle>
                    <CardDescription>{category.description}</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <ul className="space-y-4">
                      {category.tips.map((tip, tipIndex) => (
                        <li key={tipIndex} className="flex items-center gap-2">
                          <Badge variant="outline" className="flex-shrink-0">
                            Tip {tipIndex + 1}
                          </Badge>
                          <span>{tip}</span>
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>
              </TabsContent>
            ))}
          </Tabs>
        </div>
      </div>
    </div>
  );
};

export default TravelTips;
