"use client"

import React, { useEffect, useState } from "react";
import DashboardPage from "@/components/dashboard/Dashboard"
import NavigationBar from '@/components/header/Header'
import Footer from '@/components/footer/Footer'
import { isUserAuthenticated } from "@/lib/auth";

export default function Dashboard() {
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
            <DashboardPage />
            <Footer isLoggedIn={isLoggedIn} />
        </>
    )
}
