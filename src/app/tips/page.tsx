"use client"

import React, { useState, useEffect } from "react";
import TipsPage from "@/components/tips/Tips"
import NavigationBar from '@/components/header/Header'
import Footer from '@/components/footer/Footer'
import { isUserAuthenticated } from "@/lib/auth";
import { ClipLoader } from "react-spinners";

export default function TravelTips() {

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
        <>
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
                        <TipsPage />
                        <Footer isLoggedIn={!!isLoggedIn} />
                    </main>
                )}
            </div>
        </>
    );
}
