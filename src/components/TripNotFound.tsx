"use client"

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import Header from "@/components/header/Header";
import Footer from "@/components/footer/Footer";
import { ClipLoader } from "react-spinners";
import { useState, useEffect } from "react";

const TripNotFound: React.FC = () => {
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 550);

    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="flex flex-col min-h-screen">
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
          <Header />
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
          <Footer isLoggedIn={false} />
        </main>
      )}
    </div>
  );
};

export default TripNotFound;
