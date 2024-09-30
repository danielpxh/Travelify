"use client"

import React from 'react'
import LoginPage from "@/components/login/Login"
import NavigationBar from '@/components/header/Header'
import Footer from '@/components/footer/Footer'


export default function Login() {
    return (
        <>
            <NavigationBar />
            <LoginPage />
            <Footer />
        </>
    )
}
