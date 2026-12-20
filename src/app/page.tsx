"use client";

import { useState, useEffect } from "react";
import Hero from "@/components/hero/Hero";
import { ClipLoader } from "react-spinners";

export default function Home() {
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
          <Hero />
        </main>
      )}
    </div>
  );
}
