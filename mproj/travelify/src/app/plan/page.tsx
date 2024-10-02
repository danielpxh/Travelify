"use client"

import React from 'react'
import PlanPage from "@/components/plan/Result"
import NavigationBar from '@/components/header/Header'
import Footer from '@/components/footer/Footer'


export default function Planning() {
    return (
        <>
            <NavigationBar />
            <PlanPage />
            <Footer />
        </>
    )
}
