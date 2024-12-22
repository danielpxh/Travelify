"use client"

import React, { useEffect, useState } from "react";

import Cookies from "@/components/cookies/Cookies"
import NavigationBar from '@/components/header/Header'
import Footer from '@/components/footer/Footer'
import { isUserAuthenticated } from "@/lib/auth";

export default function CP() {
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
            <Cookies />
            <Footer isLoggedIn={isLoggedIn} />
        </>
    )
}
