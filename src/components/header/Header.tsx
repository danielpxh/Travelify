"use client"

import { useTheme } from 'next-themes'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { createClientComponentClient } from '@supabase/auth-helpers-nextjs'
import { User } from '@supabase/supabase-js'
import { Button } from "@/components/ui/button"
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet"
import { Moon, Sun, Menu, LogIn, LogOut, Settings, LayoutDashboard } from "lucide-react"
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Logo } from "@/components/brand/Logo"
import React, { useEffect, useState } from "react";
import { isUserAuthenticated } from "@/lib/auth";

const navItems = [
    { href: '/', label: 'Home' },
    { href: '/tips', label: 'Tips' },
    { href: '/aboutus', label: 'About' },
    { href: '/contactus', label: 'Contact' },
    { href: '/donate', label: 'Donate' },
]

const authNavItems = [
    { href: '/plan', label: 'Planner' },
    { href: '/trips', label: 'Trips' },
]

export default function NavigationBar() {
    const [isOpen, setIsOpen] = useState(false)
    const { theme, setTheme, systemTheme } = useTheme()
    const [mounted, setMounted] = useState(false)
    const [user, setUser] = useState<User | null>(null)
    const [displayName, setDisplayName] = useState<string>("")
    const router = useRouter()
    const supabase = createClientComponentClient()

    useEffect(() => {
        setMounted(true)
        const savedTheme = localStorage.getItem('theme')
        if (savedTheme) {
            setTheme(savedTheme)
        } else {
            const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches
            setTheme(prefersDark ? 'dark' : 'light')
        }

        // Load the user's preferred greeting name: first name, else the first
        // word of a custom display name, else the email local-part.
        const loadDisplayName = async (u: User | null) => {
            if (!u) { setDisplayName(""); return }
            const { data } = await supabase
                .from('users')
                .select('first_name, full_name')
                .eq('id', u.id)
                .single()
            const name =
                data?.first_name?.trim() ||
                data?.full_name?.trim()?.split(' ')[0] ||
                u.email?.split('@')[0] ||
                ""
            setDisplayName(name)
        }

        const getUser = async () => {
            const { data: { user } } = await supabase.auth.getUser()
            setUser(user)
            loadDisplayName(user)
        }
        getUser()

        const { data: authListener } = supabase.auth.onAuthStateChange((event, session) => {
            setUser(session?.user ?? null)
            loadDisplayName(session?.user ?? null)
        })

        return () => {
            authListener.subscription.unsubscribe()
        }
    }, [setTheme, supabase.auth])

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

    const handleLogout = async () => {
        await supabase.auth.signOut()
        router.push('/')
        router.refresh()
    }

    if (!mounted) return null

    return (
        <header className="bg-background shadow-sm">
            <div className="container mx-auto px-4 py-4 flex justify-between items-center">
                <Link href="/" className="flex items-center gap-2 group">
                    <Logo size={34} className="transition-transform group-hover:-rotate-6" />
                    <span className="text-2xl font-extrabold bg-gradient-to-r from-orange-500 via-rose-500 to-violet-600 bg-clip-text text-transparent">
                        Travelify
                    </span>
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
                    {user && authNavItems.map((item) => (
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
                    {user ? (
                        <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                                <Button variant="ghost" className="relative h-8 w-8 rounded-full">
                                    <Avatar className="h-8 w-8">
                                        <AvatarImage src={user.user_metadata.avatar_url} alt={user.email ?? ""} />
                                        <AvatarFallback>{user.email?.charAt(0).toUpperCase()}</AvatarFallback>
                                    </Avatar>
                                </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent className="w-56" align="end" forceMount>
                                <DropdownMenuLabel className="font-normal">
                                    <div className="flex flex-col space-y-1">
                                        <p className="text-sm font-medium leading-none">
                                            {displayName ? `Welcome, ${displayName}` : "Welcome"}
                                        </p>
                                        <p className="text-xs leading-none text-muted-foreground">
                                            {user.email}
                                        </p>
                                    </div>
                                </DropdownMenuLabel>
                                <DropdownMenuSeparator />
                                <DropdownMenuItem onClick={() => router.push('/dashboard')}>
                                    <LayoutDashboard className="mr-2 h-4 w-4" />
                                    <span>Dashboard</span>
                                </DropdownMenuItem>
                                <DropdownMenuItem onClick={() => router.push('/settings')}>
                                    <Settings className="mr-2 h-4 w-4" />
                                    <span>Settings</span>
                                </DropdownMenuItem>
                                <DropdownMenuSeparator />
                                <DropdownMenuItem onClick={handleLogout}>
                                    <LogOut className="mr-2 h-4 w-4" />
                                    <span>Log out</span>
                                </DropdownMenuItem>
                            </DropdownMenuContent>
                        </DropdownMenu>
                    ) : (
                        <Button variant="outline" size="sm" asChild>
                            <Link href="/login">
                                <LogIn className="h-4 w-4 mr-2" />
                                Login
                            </Link>
                        </Button>
                    )}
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
                            {user && authNavItems.map((item) => (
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
                            {user ? (
                                <>
                                    <Button variant="outline" size="sm" asChild className="w-full justify-start" onClick={() => { router.push('/dashboard'); setIsOpen(false); }}>
                                        <Link href="/dashboard">
                                            <LayoutDashboard className="h-4 w-4 mr-2" />
                                            Dashboard
                                        </Link>
                                    </Button>
                                    <Button variant="outline" size="sm" asChild className="w-full justify-start" onClick={() => { router.push('/settings'); setIsOpen(false); }}>
                                        <Link href="/settings">
                                            <Settings className="h-4 w-4 mr-2" />
                                            Settings
                                        </Link>
                                    </Button>
                                    <Button variant="outline" size="sm" className="w-full justify-start" onClick={() => { handleLogout(); setIsOpen(false); }}>
                                        <LogOut className="h-4 w-4 mr-2" />
                                        Log out
                                    </Button>
                                </>
                            ) : (
                                <Button variant="outline" size="sm" asChild className="w-full justify-start">
                                    <Link href="/login" onClick={() => setIsOpen(false)}>
                                        <LogIn className="h-4 w-4 mr-2" />
                                        Login
                                    </Link>
                                </Button>
                            )}
                        </nav>
                    </SheetContent>
                </Sheet>
            </div>
        </header>
    )
}