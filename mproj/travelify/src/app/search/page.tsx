"use client"

import React from 'react'
import SearchInterface from "@/components/plan/SearchInterface"
import NavigationBar from '@/components/header/Header'
import Footer from '@/components/footer/Footer'


export default function Planning() {
    return (
        <>
            <NavigationBar />
            <SearchInterface />
            <Footer />
        </>
    )
}
