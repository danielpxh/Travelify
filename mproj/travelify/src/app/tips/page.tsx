"use client"

import React, { useState, useEffect } from "react";
import TipsPage from "@/components/tips/Tips"
import NavigationBar from '@/components/header/Header'
import Footer from '@/components/footer/Footer'
import { isUserAuthenticated } from "@/lib/auth";


export default function TravelTips() {

    const [isLoggedIn, setIsLoggedIn] = useState(false);

    useEffect(() => {
        async function checkAuth() {
            const authenticated = await isUserAuthenticated();
            setIsLoggedIn(authenticated);
        }
        checkAuth();
    }, []);

    return (
        <>
            <NavigationBar />
            <TipsPage />
            <Footer isLoggedIn={isLoggedIn} />
        </>
    )
}
