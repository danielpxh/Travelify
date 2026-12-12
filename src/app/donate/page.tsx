"use client"

import React, { useEffect, useState } from "react";
import DonationPage from "@/components/donation/Donation"
import NavigationBar from '@/components/header/Header'
import Footer from '@/components/footer/Footer'
import { isUserAuthenticated } from "@/lib/auth";

export default function DonateUs() {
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
            <DonationPage />
            <Footer isLoggedIn={isLoggedIn} />
        </>
    )
}
