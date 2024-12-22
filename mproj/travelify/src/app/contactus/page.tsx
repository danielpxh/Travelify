"use client"

import React, { useEffect, useState } from 'react'
import ContactUsPage from "@/components/contactus/ContactUs"
import NavigationBar from '@/components/header/Header'
import Footer from '@/components/footer/Footer'
import { isUserAuthenticated } from "@/lib/auth";

export default function ContactUs() {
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
        <ContactUsPage />
        <Footer isLoggedIn={isLoggedIn} />
      </>
    );
}
