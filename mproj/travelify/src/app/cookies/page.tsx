"use client"

import React from 'react'
import Cookies from "@/components/cookies/Cookies"
import NavigationBar from '@/components/header/Header'
import Footer from '@/components/footer/Footer'


export default function CP() {
    return (
        <>
            <NavigationBar />
            <Cookies />
            <Footer />
        </>
    )
}
