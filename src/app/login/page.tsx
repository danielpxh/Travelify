"use client"

import React, { useState, useEffect } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import LoginPage from "@/components/login/Login"
import NavigationBar from '@/components/header/Header'
import Footer from '@/components/footer/Footer'
import Preloader from '@/components/preloader/Preloader'

export default function Login() {
    const [isLoading, setIsLoading] = useState(true)

    useEffect(() => {
        const timer = setTimeout(() => {
            setIsLoading(false)
        }, 2000) // 2 seconds delay, adjust as needed

        return () => clearTimeout(timer)
    }, [])

    return (
        <AnimatePresence mode="wait">
            {isLoading ? (
                <Preloader key="preloader" />
            ) : (
                <motion.div
                    key="content"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.5 }}
                >
                    <NavigationBar />
                    <LoginPage />
                    <Footer isLoggedIn={false} />
                </motion.div>
            )}
        </AnimatePresence>
    )
}