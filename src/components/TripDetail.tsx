"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  FaPlaneDeparture,
  FaPlaneArrival,
  FaWallet,
  FaDollarSign,
  FaGem,
  FaUser,
  FaUsers,
  FaCamera,
  FaMountain,
  FaTheaterMasks,
  FaGlassCheers,
  FaUtensilSpoon,
  FaCarrot,
  FaBacon,
} from "react-icons/fa";
import { MdFamilyRestroom } from "react-icons/md";
import { TbFriends } from "react-icons/tb";
import { QRCodeSVG } from "qrcode.react";
import { Timeline } from "antd";

const Map = dynamic(() => import("@/components/Map"), {
  ssr: false,
  loading: () => (
    <div className="h-[500px] flex items-center justify-center">
      Loading map...
    </div>
  ),
});

interface Point {
  id: string;
  name: string;
  description: string;
  latitude: number;
  longitude: number;
}

interface Day {
  id: string;
  day_number: number;
  places: { id: string; name: string; description: string }[];
  restaurants: { id: string; name: string; description: string }[];
  activities: { id: string; name: string; description: string }[];
}

function DayPlan({ day }: { day: Day }) {
  return (
    <Accordion type="single" collapsible className="w-full">
      <AccordionItem value={`day-${day.day_number}`}>
        <AccordionTrigger>Day {day.day_number}</AccordionTrigger>
        <AccordionContent>
          <div className="space-y-4">
            {day.places.length > 0 && (
              <div>
                <h4 className="font-semibold flex items-center mb-2">
                  <FaCamera className="w-4 h-4 mr-2" /> Places to Visit
                </h4>
                <ul className="space-y-2">
                  {day.places.map((place) => (
                    <li key={place.id}>
                      <span className="font-medium">{place.name}</span>
                      <p className="text-sm text-muted-foreground">
                        {place.description}
                      </p>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {day.restaurants.length > 0 && (
              <div>
                <h4 className="font-semibold flex items-center mb-2">
                  <FaUtensilSpoon className="w-4 h-4 mr-2" /> Restaurants
                </h4>
                <ul className="space-y-2">
                  {day.restaurants.map((restaurant) => (
                    <li key={restaurant.id}>
                      <span className="font-medium">{restaurant.name}</span>
                      <p className="text-sm text-muted-foreground">
                        {restaurant.description}
                      </p>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {day.activities.length > 0 && (
              <div>
                <h4 className="font-semibold flex items-center mb-2">
                  <FaTheaterMasks className="w-4 h-4 mr-2" /> Activities
                </h4>
                <ul className="space-y-2">
                  {day.activities.map((activity) => (
                    <li key={activity.id}>
                      <span className="font-medium">{activity.name}</span>
                      <p className="text-sm text-muted-foreground">
                        {activity.description}
                      </p>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </AccordionContent>
      </AccordionItem>
    </Accordion>
  );
}

interface Trip {
  slug: string;
  name: string;
  type: "BUDGET" | "MODERATE" | "LUXURY";
  from_place: string;
  to_place: string;
  with?: string;
  budget: number;
  dailyplan: Day[];
}

export function TripDetail({ trip }: { trip: Trip }) {
  const [isCopied, setIsCopied] = useState(false);
  const [selectedPoint, setSelectedPoint] = useState<Point | undefined>(
    undefined
  );
  const tripUrl = `https://travelify-ai.vercel.app/trip/${trip.slug}`;

  const getTravelingWithIcon = () => {
    switch (trip.with?.toLowerCase()) {
      case "solo":
        return <FaUser className="mr-2 h-4 w-4" />;
      case "family":
        return <MdFamilyRestroom className="mr-2 h-4 w-4" />;
      case "friends":
        return <FaUsers className="mr-2 h-4 w-4" />;
      default:
        return <TbFriends className="mr-2 h-4 w-4" />;
    }
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(tripUrl).then(() => {
      setIsCopied(true);
      setTimeout(() => setIsCopied(false), 2000);
    });
  };

  const handleMapPointClick = (point: Point) => {
    setSelectedPoint(point);
  };

  const getAllMapPoints = () => {
    return trip.dailyplan.flatMap((day: any) => [
      ...day.places,
      ...day.restaurants,
      ...day.activities,
    ]);
  };

  const renderTimelineItems = () => {
    return trip.dailyplan.map((day, index) => ({
      color: index % 2 === 0 ? "green" : "blue",
      children: (
        <div key={day.id}>
          <h3 className="font-bold">Day {day.day_number}</h3>
          <ul className="list-disc list-inside">
            {day.places.map((place) => (
              <li key={place.id}>{place.name}</li>
            ))}
            {day.activities.map((activity) => (
              <li key={activity.id}>{activity.name}</li>
            ))}
          </ul>
        </div>
      ),
    }));
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex justify-between items-start">
      <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100">{trip.name}</h1>
      <Badge variant="outline" className="text-lg text-gray-900 dark:text-gray-100">
        {trip.type === "BUDGET" ? (
        <FaWallet className="mr-1 h-3 w-3" />
        ) : trip.type === "MODERATE" ? (
        <FaDollarSign className="mr-1 h-3 w-3" />
        ) : (
        <FaGem className="mr-1 h-3 w-3" />
        )}
        Trip Type:{" "}
        {trip.type.charAt(0).toUpperCase() + trip.type.slice(1).toLowerCase()}
      </Badge>
      </div>
      <Card>
      <CardContent className="pt-6">
        <div className="grid grid-cols-2 gap-4">
        <div className="flex items-center text-sm text-muted-foreground dark:text-gray-400">
          <FaPlaneDeparture className="mr-2 h-4 w-4" />
          <span>From: {trip.from_place}</span>
        </div>
        <div className="flex items-center text-sm text-muted-foreground dark:text-gray-400">
          <FaPlaneArrival className="mr-2 h-4 w-4" />
          <span>To: {trip.to_place}</span>
        </div>
        <div className="flex items-center text-sm text-muted-foreground dark:text-gray-400">
          {getTravelingWithIcon()}
          <span>
          Travelling with:{" "}
          {trip.with
            ? trip.with.charAt(0).toUpperCase() + trip.with.slice(1)
            : "Not specified"}
          </span>
        </div>
        <div className="flex items-center text-sm text-muted-foreground dark:text-gray-400">
          <FaDollarSign className="mr-2 h-4 w-4" />
          <span>Budget: RM{trip.budget}</span>
        </div>
        </div>
      </CardContent>
      </Card>
      <div className="flex justify-end py-8">
      <Dialog>
        <DialogTrigger asChild>
        <Button variant="default">Share</Button>
        </DialogTrigger>
        <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Share your itinerary with friends</DialogTitle>
        </DialogHeader>
        <div className="flex items-center space-x-2">
          <Input value={tripUrl} readOnly className="flex-1" />
          <Button onClick={copyToClipboard} size="sm">
          {isCopied ? "Copied!" : "Copy"}
          </Button>
        </div>
        <div className="flex justify-center mt-4">
          <QRCodeSVG value={tripUrl} size={200} />
        </div>
        </DialogContent>
      </Dialog>
      </div>
      <Tabs defaultValue="itinerary">
      <TabsList className="grid w-full grid-cols-2">
        <TabsTrigger value="itinerary">Itinerary</TabsTrigger>
        <TabsTrigger value="map">Map</TabsTrigger>
      </TabsList>
      <TabsContent value="itinerary" className="space-y-4">
        {trip.dailyplan.map((day: Day) => (
        <DayPlan key={day.id} day={day} />
        ))}
      </TabsContent>
      <TabsContent value="map">
        <Card>
        <CardHeader>
          <CardTitle className="text-center mb-4">Trip Map</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-[500px]">
          <Map points={getAllMapPoints()} selectedPoint={selectedPoint} />
          </div>
        </CardContent>
        </Card>
      </TabsContent>
      </Tabs>
      <div className="py-8"></div>
      <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="mb-4 text-center">Trip Timeline</CardTitle>
        </CardHeader>
        <CardContent>
          <Timeline
        mode="alternate"
        items={renderTimelineItems().map((item) => ({
          ...item,
          children: (
            <div className="text-gray-900 dark:text-gray-100">{item.children}</div>
          ),
        }))}
        className="dark:text-gray-100 text-gray-900"
          />
        </CardContent>
      </Card>
      </div>
    </div>
  );
}
