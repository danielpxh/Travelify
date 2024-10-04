"use client"

import React from 'react'
import PrivacyPolicy from "@/components/privacy/Privacy"
import NavigationBar from '@/components/header/Header'
import Footer from '@/components/footer/Footer'


export default function PP() {
    return (
        <>
            <NavigationBar />
            <PrivacyPolicy />
            <Footer />
        </>
    )
}
