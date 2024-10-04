"use client"

import React from 'react'
import TermsOfService from "@/components/terms/ToS"
import NavigationBar from '@/components/header/Header'
import Footer from '@/components/footer/Footer'


export default function ToS() {
    return (
        <>
            <NavigationBar />
            <TermsOfService />
            <Footer />
        </>
    )
}
