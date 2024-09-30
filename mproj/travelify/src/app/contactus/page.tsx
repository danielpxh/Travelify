"use client"

import React from 'react'
import ContactUsPage from "@/components/contactus/ContactUs"
import NavigationBar from '@/components/header/Header'
import Footer from '@/components/footer/Footer'


export default function ContactUs() {
    return (
        <>
            <NavigationBar />
            <ContactUsPage />
            <Footer />
        </>
    )
}
