"use client"

import { useState, useEffect } from 'react'
import { useTheme } from 'next-themes'
import Link from 'next/link'
import { Button } from "@/components/ui/button"
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet"
import { Moon, Sun, Menu, LogIn } from "lucide-react"
import React from 'react'

const navItems = [
    { href: '/', label: 'Home' },
    { href: '/aboutus', label: 'About Us' },
    { href: '/contactus', label: 'Contact Us' },
    { href: '/donate', label: 'Donate' },
]

export default function NavigationBar() {
    const [isOpen, setIsOpen] = useState(false)
    const { theme, setTheme, systemTheme } = useTheme()
    const [mounted, setMounted] = useState(false)

    useEffect(() => {
        setMounted(true)
        const savedTheme = localStorage.getItem('theme')
        if (savedTheme) {
            setTheme(savedTheme)
        } else {
            const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches
            setTheme(prefersDark ? 'dark' : 'light')
        }
    }, [setTheme])

    useEffect(() => {
        if (theme) {
            localStorage.setItem('theme', theme)
            document.documentElement.classList.toggle('dark', theme === 'dark')
        }
    }, [theme])

    const currentTheme = theme === 'system' ? systemTheme : theme

    const toggleTheme = () => {
        const newTheme = currentTheme === 'light' ? 'dark' : 'light'
        setTheme(newTheme)
    }

    if (!mounted) return null

    return (
        <header className="bg-background shadow-sm">
            <div className="container mx-auto px-4 py-4 flex justify-between items-center">
                <Link href="/" className="text-2xl font-bold text-primary">
                    Travelify
                </Link>
                <nav className="hidden md:flex space-x-4 items-center">
                    {navItems.map((item) => (
                        <Link
                            key={item.href}
                            href={item.href}
                            className="text-sm font-medium hover:text-primary"
                        >
                            {item.label}
                        </Link>
                    ))}
                    <Button
                        variant="ghost"
                        size="icon"
                        onClick={toggleTheme}
                        aria-label="Toggle theme"
                    >
                        {currentTheme === 'light' ? <Moon className="h-5 w-5" /> : <Sun className="h-5 w-5" />}
                    </Button>
                    <Button variant="outline" size="sm" asChild>
                        <Link href="/login">
                            <LogIn className="h-4 w-4 mr-2" />
                            Login
                        </Link>
                    </Button>
                </nav>
                <Sheet open={isOpen} onOpenChange={setIsOpen}>
                    <SheetTrigger asChild>
                        <Button variant="outline" size="icon" className="md:hidden">
                            <Menu className="h-6 w-6" />
                        </Button>
                    </SheetTrigger>
                    <SheetContent side="right">
                        <nav className="flex flex-col space-y-4">
                            {navItems.map((item) => (
                                <Link
                                    key={item.href}
                                    href={item.href}
                                    className="text-sm font-medium hover:text-primary"
                                    onClick={() => setIsOpen(false)}
                                >
                                    {item.label}
                                </Link>
                            ))}
                            <Button
                                variant="ghost"
                                size="sm"
                                onClick={toggleTheme}
                                className="justify-start"
                            >
                                {currentTheme === 'light' ? (
                                    <>
                                        <Moon className="h-5 w-5 mr-2" />
                                        Dark Mode
                                    </>
                                ) : (
                                    <>
                                        <Sun className="h-5 w-5 mr-2" />
                                        Light Mode
                                    </>
                                )}
                            </Button>
                            <Button variant="outline" size="sm" asChild className="w-full justify-start">
                                <Link href="/login" onClick={() => setIsOpen(false)}>
                                    <LogIn className="h-4 w-4 mr-2" />
                                    Login
                                </Link>
                            </Button>
                        </nav>
                    </SheetContent>
                </Sheet>
            </div>
        </header>
    )
}