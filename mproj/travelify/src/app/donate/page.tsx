"use client"

import React from 'react'
import DonationPage from "@/components/donation/Donation"
import NavigationBar from '@/components/header/Header'
import Footer from '@/components/footer/Footer'


export default function DonateUs() {
    return (
        <>
            <NavigationBar />
            <DonationPage />
            <Footer />
        </>
    )
}
