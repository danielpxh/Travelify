"use client"

import React, { useEffect, useState } from "react";
import PrivacyPolicy from "@/components/privacy/Privacy"
import NavigationBar from '@/components/header/Header'
import Footer from '@/components/footer/Footer'
import { isUserAuthenticated } from "@/lib/auth";

export default function PP() {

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
            <PrivacyPolicy />
            <Footer isLoggedIn={isLoggedIn} />
        </>
    )
}
