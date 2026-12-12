"use client"

import React, { useEffect, useState } from "react";
import AboutUsPage from "@/components/aboutus/AboutUs"
import NavigationBar from '@/components/header/Header'
import Footer from '@/components/footer/Footer'
import { isUserAuthenticated } from "@/lib/auth";


export default function AboutUs() {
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
      <AboutUsPage />
      <Footer isLoggedIn={isLoggedIn} />
    </>
  )
}
