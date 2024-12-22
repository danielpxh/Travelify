"use client";

import React from "react";

interface Destination {
  name: string;
  description: string;
  activities: string[];
  bestTimeToVisit: string;
  estimatedBudget: string;
}

interface TravelDestinationsProps {
  destinations: Destination[];
}

export default function TravelDestinations({
  destinations,
}: TravelDestinationsProps) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      {destinations.map((destination, index) => (
        <div
          key={index}
          className="border rounded-lg p-4 shadow-md hover:shadow-lg transition"
        >
          <h3 className="text-lg font-bold">{destination.name}</h3>
          <p className="text-sm text-gray-700 mb-2">
            {destination.description}
          </p>
          <p className="text-sm font-semibold">Best Time to Visit:</p>
          <p className="text-sm text-gray-600">{destination.bestTimeToVisit}</p>
          <p className="text-sm font-semibold">Estimated Budget:</p>
          <p className="text-sm text-gray-600">{destination.estimatedBudget}</p>
          <p className="text-sm font-semibold mt-2">Activities:</p>
          <ul className="list-disc list-inside text-sm text-gray-600">
            {destination.activities.map((activity, idx) => (
              <li key={idx}>{activity}</li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}
