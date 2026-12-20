"use client"

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { ClipLoader } from "react-spinners";
import { useState, useEffect } from "react";

const TripNotFound: React.FC = () => {
  const [isLoading, setIsLoading] = useState(false);

  return (
    <div className="flex flex-col flex-grow">
      {isLoading ? (
        <div className="flex justify-center items-center flex-grow">
          <ClipLoader
            className="items-center justify-center"
            color="linear-gradient(to right, #3498db, #8e44ad)"
            loading={isLoading}
            size={50}
          />
        </div>
      ) : (
        <main className="flex-grow">
          <div className="container mx-auto px-4 py-10 mb-12 md:py-12">
            <Card>
              <CardHeader>
                <CardTitle>Trip Not Found</CardTitle>
              </CardHeader>
              <CardContent>
                <p>
                  Sorry, we couldn&apos;t find the trip you&apos;re looking
                  for.
                </p>
              </CardContent>
            </Card>
          </div>
        </main>
      )}
    </div>
  );
};

export default TripNotFound;
