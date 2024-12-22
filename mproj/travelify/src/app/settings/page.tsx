"use client"

import React, {useState, useEffect} from 'react'
import Settings from "@/components/settings/Settings"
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
            <Settings />
            <Footer isLoggedIn={isLoggedIn} />
        </>
    )
}
