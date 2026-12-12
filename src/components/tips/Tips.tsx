import React, { useState } from "react";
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
import { ScrollArea } from "@/components/ui/scroll-area";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { AIProviderSelect } from "@/components/ai/AIProviderSelect";
import Image from "next/image";

export default function TipsPage() {
  const [query, setQuery] = useState("");
  const [aiResponse, setAiResponse] = useState("");
  const [responseImages, setResponseImages] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [provider, setProvider] = useState("gemini");
  const [answeredBy, setAnsweredBy] = useState<{
    provider: string;
    model: string;
  } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) {
      setError("Please enter a query to generate a tip.");
      return;
    }
    setIsLoading(true);
    setError("");
    try {
      const response = await fetch("/api/generate-tips", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ prompt: query, provider }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Failed to generate tip");
      }

      setAiResponse(data.text);
      setResponseImages(data.images || []);
      if (data.provider) {
        setAnsweredBy({ provider: data.provider, model: data.model });
      }
    } catch (error) {
      console.error("Error getting AI response:", error);
      if (error instanceof Error) {
        setError(error.message);
      } else {
        setError("An unknown error occurred.");
      }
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
    <div className="max-w-4xl mx-auto space-y-6 p-4 py-8 md:py-10">
      <Card className="border-0 bg-gradient-to-r from-emerald-500 to-teal-600 text-white shadow-lg">
        <CardHeader>
          <CardTitle className="text-3xl md:text-4xl font-bold">
            Malaysian Travel Guide
          </CardTitle>
          <CardDescription className="text-base text-white/80">
            Local, AI-powered tips for every corner of Malaysia
          </CardDescription>
        </CardHeader>
      </Card>

      <Card className="border-2">
        <CardHeader>
          <CardTitle>Personalized Malaysian Travel Tips</CardTitle>
          <CardDescription>
            Get customized travel advice for your Malaysian adventure
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              placeholder="Ask about any Malaysian destination..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="h-12"
            />
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <AIProviderSelect value={provider} onChange={setProvider} />
              <Button
                type="submit"
                disabled={isLoading}
                className="w-full sm:w-auto"
              >
                {isLoading ? "Generating tip..." : "Get Tip"}
              </Button>
            </div>
          </form>

          {error && (
            <Alert variant="destructive">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          {aiResponse && (
            <div className="space-y-4">
              {answeredBy && (
                <div className="flex justify-end">
                  <Badge variant="secondary" className="text-xs">
                    Answered by {answeredBy.provider} · {answeredBy.model}
                  </Badge>
                </div>
              )}
              <ScrollArea className="h-[300px] rounded-md border p-4">
                <div className="whitespace-pre-line">{aiResponse}</div>
              </ScrollArea>

              {responseImages.length > 0 && (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
                  {responseImages.map((img, index) => (
                  <Image
                    key={index}
                    src={img}
                    alt={`Travel destination ${index + 1}`}
                    width={500}
                    height={300}
                    className="w-full h-48 object-cover rounded-lg"
                  />
                  ))}
                </div>
              )}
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
    </div>
  );
}
