"use client"

import React from 'react'
import SignUpPage from "@/components/signup/SignUp"
import NavigationBar from '@/components/header/Header'
import Footer from '@/components/footer/Footer'


export default function SignUp() {
    return (
        <>
            <NavigationBar />
            <SignUpPage />
            <Footer isLoggedIn={false} />
        </>
    )
}
