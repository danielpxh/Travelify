"use client";

import { useState, useEffect } from "react";
import NavigationBar from "@/components/header/Header";
import Footer from "@/components/footer/Footer";
import Hero from "@/components/hero/Hero";
import ChatWidget from "@/components/ChatWidget";
import { ClipLoader } from "react-spinners";
import { isUserAuthenticated } from "@/lib/auth";

export default function Home() {
  const [isLoading, setIsLoading] = useState(true);
  const [isLoggedIn, setIsLoggedIn] = useState<boolean | null>(null);

  useEffect(() => {
    isUserAuthenticated().then(setIsLoggedIn);
  }, []);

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
          <NavigationBar />
          <Hero />
          <ChatWidget />
          <Footer isLoggedIn={isLoggedIn ?? false} />
        </main>
      )}
    </div>
  );
}
