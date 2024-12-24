"use client";

import { useState } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import {
  FaPlane,
  FaHotel,
  FaUtensils,
  FaSuitcase,
  FaMapMarkedAlt,
  FaMoneyBillWave,
} from "react-icons/fa";
import { useToast } from "@/hooks/use-toast";

const getAIResponse = async (query: string) => {
  const response = await fetch("/api/generate-tips", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      prompt: `Generate a travel tip for the following query: ${query}`,
    }),
  });

  if (!response.ok) {
    throw new Error("Failed to generate tip");
  }

  const data = await response.json();
  return data.text;
};

export default function TipsPage() {
  const [query, setQuery] = useState("");
  const [aiResponse, setAiResponse] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const { toast } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) {
      setError("Please enter a query to generate a tip.");
      toast({ title: "Error", description: "Please enter a query to generate a tip." });
      return;
    }
    setIsLoading(true);
    setError("");
    try {
      const response = await getAIResponse(query);
      setAiResponse(response);
    } catch (error) {
      console.error("Error getting AI response:", error);
      setAiResponse(
        "Sorry, there was an error generating the tip. Please try again."
      );
    } finally {
      setIsLoading(false);
    }
  };

  const tips = [
    {
      icon: <FaPlane className="w-6 h-6" />,
      title: "Flight Booking",
      content: "Book flights 6-8 weeks in advance for the best deals.",
    },
    {
      icon: <FaHotel className="w-6 h-6" />,
      title: "Accommodation",
      content:
        "Consider staying in locally-owned accommodations for a more authentic experience.",
    },
    {
      icon: <FaUtensils className="w-6 h-6" />,
      title: "Local Cuisine",
      content:
        "Try street food, but ensure it's from busy stalls with high turnover.",
    },
    {
      icon: <FaSuitcase className="w-6 h-6" />,
      title: "Packing",
      content:
        "Roll your clothes instead of folding to save space and reduce wrinkles.",
    },
    {
      icon: <FaMapMarkedAlt className="w-6 h-6" />,
      title: "Navigation",
      content: "Download offline maps for your destination before you travel.",
    },
    {
      icon: <FaMoneyBillWave className="w-6 h-6" />,
      title: "Budgeting",
      content:
        "Set a daily budget and track your expenses to avoid overspending.",
    },
  ];

  return (
    <div className="max-w-4xl mx-auto space-y-6 p-4 py-8 md:py-10 mb-10">
      <h1 className="text-3xl font-bold text-center mb-6">Travel Tips</h1>

      <Card>
        <CardHeader>
          <CardTitle>Personalized AI Travel Tips</CardTitle>
          <CardDescription>
            Get customized travel advice powered by Gemini Pro AI
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              placeholder="Ask for a travel tip..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
            <Button type="submit" disabled={isLoading}>
              {isLoading ? "Generating tip..." : "Get Tip"}
            </Button>
          </form>
          {aiResponse && (
            <div className="mt-4 p-4 bg-muted rounded-md">
              <p>{aiResponse}</p>
            </div>
          )}
        </CardContent>
      </Card>

      <Tabs defaultValue="all">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="all">All Tips</TabsTrigger>
          <TabsTrigger value="popular">Popular</TabsTrigger>
          <TabsTrigger value="recent">Recent</TabsTrigger>
        </TabsList>
        <TabsContent value="all">
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {tips.map((tip, index) => (
              <Card key={index}>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    {tip.icon}
                    {tip.title}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p>{tip.content}</p>
                </CardContent>
                <CardFooter>
                  <Badge variant="outline">Travel Hack</Badge>
                </CardFooter>
              </Card>
            ))}
          </div>
        </TabsContent>
        <TabsContent value="popular">
          <p className="text-center text-muted-foreground mb-10 py-10">
            Popular tips coming soon!
          </p>
        </TabsContent>
        <TabsContent value="recent">
          <p className="text-center text-muted-foreground mb-10 py-10">
            Recent tips coming soon!
          </p>
        </TabsContent>
      </Tabs>
      {error && (
        <div className="text-red-500 text-center mt-4">
          {error}
        </div>
      )}
    </div>
  );
}
