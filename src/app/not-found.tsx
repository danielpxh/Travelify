"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import NavigationBar from "@/components/header/Header";
import Footer from "@/components/footer/Footer";
import { ClipLoader } from "react-spinners";
import { Button } from "@/components/ui/button";
import { isUserAuthenticated } from "@/lib/auth";
import { Home, AlertCircle } from "lucide-react";

export default function NotFound() {
    const [isLoading, setIsLoading] = useState(true);
    const [isLoggedIn, setIsLoggedIn] = useState<boolean | null>(null);
    const router = useRouter();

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
                    <div className="flex flex-col items-center justify-center flex-grow py-16 md:py-20 bg-gradient-to-b from-background to-muted pt-[-4rem]">
                        <div className="container px-4 md:px-8 py-16 md:py-20 flex flex-col items-center justify-center space-y-8 text-center">
                            <div className="space-y-4">
                                <AlertCircle className="h-24 w-24 text-muted-foreground mx-auto animate-pulse" />
                                <h1 className="text-5xl font-bold tracking-tighter sm:text-6xl md:text-7xl">
                                    404: Page Not Found
                                </h1>
                                <p className="mx-auto max-w-[700px] text-lg text-muted-foreground md:text-xl">
                                    Oops! The page you&apos;re looking for seems to have wandered off
                                    on its own adventure.
                                </p>
                            </div>
                            <div className="space-x-4">
                                <Button
                                    onClick={() => router.push("/")}
                                    className="inline-flex items-center justify-center"
                                >
                                    <Home className="mr-2 h-4 w-4" />
                                    Back to Home
                                </Button>
                            </div>
                        </div>
                    </div>
                    <Footer isLoggedIn={isLoggedIn ?? false} />
                </main>
            )}
        </div>
    );
}
