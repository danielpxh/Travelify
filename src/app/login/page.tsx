"use client"

import React, { useState, useEffect } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import LoginPage from "@/components/login/Login"
import Preloader from '@/components/preloader/Preloader'

export default function Login() {
    const [isLoading, setIsLoading] = useState(false)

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
                    <LoginPage />
                </motion.div>
            )}
        </AnimatePresence>
    )
}