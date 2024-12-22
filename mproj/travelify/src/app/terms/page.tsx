"use client"

import React, { useState, useEffect } from 'react'
import TermsOfService from "@/components/terms/ToS"
import NavigationBar from '@/components/header/Header'
import Footer from '@/components/footer/Footer'
import { isUserAuthenticated } from "@/lib/auth";

export default function ToS() {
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
            <TermsOfService />
            <Footer isLoggedIn={isLoggedIn} />
        </>
    )
}
