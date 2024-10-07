"use client"

import React from 'react'
import DashboardPage from "@/components/dashboard/Dashboard"
import NavigationBar from '@/components/header/Header'
import Footer from '@/components/footer/Footer'


export default function Dashboard() {
    return (
        <>
            <NavigationBar />
            <DashboardPage />
            <Footer />
        </>
    )
}
