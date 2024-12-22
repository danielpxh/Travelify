"use client"

import React, { useEffect, useState } from "react";
import PlanPage from "@/components/plan/Plan"
import NavigationBar from '@/components/header/Header'
import Footer from '@/components/footer/Footer'
import { isUserAuthenticated } from "@/lib/auth";

export default function Planning() {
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
            <PlanPage />
            <Footer isLoggedIn={isLoggedIn} />
        </>
    )
}
