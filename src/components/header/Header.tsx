"use client"

import { supabase } from "@/lib/supabaseClient";
import { useTheme } from 'next-themes'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Button } from "@/components/ui/button"
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet"
import { Moon, Sun, Menu, LogIn, LogOut, Settings, LayoutDashboard, House, Lightbulb, Compass, Plane, Info, Heart, Mail } from "lucide-react"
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
import { usePathname } from "next/navigation";
import { TravelifyLoader } from "@/components/brand/TravelifyLoader";
import { clearAuthCache } from "@/lib/auth";
import { useAuth } from "@/components/auth/AuthProvider";

const MENU_ICONS: Record<string, typeof House> = {
    '/': House,
    '/tips': Lightbulb,
    '/plan': Compass,
    '/trips': Plane,
    '/aboutus': Info,
    '/donate': Heart,
    '/contactus': Mail,
}

const navItems = [
    { href: '/', label: 'Home' },
    { href: '/tips', label: 'Tips' },
]

const authNavItems = [
    { href: '/plan', label: 'Planner' },
    { href: '/trips', label: 'Trips' },
]

const tailNavItems = [
  { href: "/aboutus", label: "About" },
  { href: "/donate", label: "Donate" },
  { href: "/contactus", label: "Contact" },
]

export default function NavigationBar() {
    const [isOpen, setIsOpen] = useState(false)
    const { theme, setTheme, systemTheme } = useTheme()
    const { user, ready, displayName, hint } = useAuth()
    // Branded loader while switching tabs; hidden once the new page has shown.
    const [pageLoading, setPageLoading] = useState(false)
    const pathname = usePathname()
    useEffect(() => {
        setPageLoading(false)
    }, [pathname])
    const startPageLoading = (href: string) => {
        if (href !== pathname) setPageLoading(true)
    }
    const router = useRouter()

    useEffect(() => {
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

    const handleLogout = async () => {
        await supabase.auth.signOut()
        clearAuthCache()
        router.push('/')
        router.refresh()
    }

    return (
        <>
        {pageLoading && <TravelifyLoader label="Opening page…" />}
        <header className="bg-background shadow-sm">
            <div className="container mx-auto px-4 py-4 flex justify-between items-center">
                <Link href="/" onClick={() => startPageLoading('/')} className="flex items-center gap-2 group">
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
                            onClick={() => startPageLoading(item.href)}
                            className="text-sm font-medium hover:text-primary"
                        >
                            {item.label}
                        </Link>
                    ))}
                    {[...(user || (!ready && hint) ? authNavItems : []), ...tailNavItems].map((item) => (
                        <Link
                            key={item.href}
                            href={item.href}
                            onClick={() => startPageLoading(item.href)}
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
                        <Moon className="h-5 w-5 dark:hidden" /><Sun className="hidden h-5 w-5 dark:block" />
                    </Button>
                    {!ready && hint ? <span className="inline-block h-9 w-24 animate-pulse rounded-md bg-muted" /> : user ? (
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
                                            {displayName ? `Welcome back, ${displayName}` : <span className="inline-block h-4 w-28 animate-pulse rounded bg-muted" />}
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
                    <SheetContent side="right" className="flex w-[85%] max-w-sm flex-col gap-6 p-6">
                        <div className="flex items-center gap-2">
                            <Logo size={28} />
                            <span className="text-xl font-extrabold bg-gradient-to-r from-orange-500 via-rose-500 to-violet-600 bg-clip-text text-transparent">Travelify</span>
                        </div>
                        <nav className="flex flex-col gap-1">
                            {[...navItems, ...(user || (!ready && hint) ? authNavItems : []), ...tailNavItems].map((item) => {
                                const Icon = MENU_ICONS[item.href] ?? House
                                const active = pathname === item.href
                                return (
                                    <Link
                                        key={item.href}
                                        href={item.href}
                                        onClick={() => { setIsOpen(false); startPageLoading(item.href) }}
                                        className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors hover:bg-accent ${active ? "bg-accent text-accent-foreground" : ""}`}
                                    >
                                        <Icon className="h-4 w-4 text-muted-foreground" />
                                        {item.label}
                                    </Link>
                                )
                            })}
                        </nav>
                        <div className="mt-auto flex flex-col gap-2 border-t pt-4">
                            <button
                                type="button"
                                onClick={toggleTheme}
                                className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm font-medium transition-colors hover:bg-accent"
                            >
                                <Moon className="h-4 w-4 text-muted-foreground dark:hidden" />
                                <Sun className="hidden h-4 w-4 text-muted-foreground dark:block" />
                                {currentTheme === "light" ? "Dark mode" : "Light mode"}
                            </button>
                            {!ready && hint ? (
                                <span className="mx-3 inline-block h-9 w-40 animate-pulse rounded-md bg-muted" />
                            ) : user ? (
                                <>
                                    <p className="px-3 pt-2 text-xs text-muted-foreground">
                                        {displayName ? `Welcome back, ${displayName}` : "Signed in"}
                                    </p>
                                    <Link href="/dashboard" onClick={() => setIsOpen(false)} className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors hover:bg-accent">
                                        <LayoutDashboard className="h-4 w-4 text-muted-foreground" /> Dashboard
                                    </Link>
                                    <Link href="/settings" onClick={() => setIsOpen(false)} className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors hover:bg-accent">
                                        <Settings className="h-4 w-4 text-muted-foreground" /> Settings
                                    </Link>
                                    <button
                                        type="button"
                                        onClick={() => { handleLogout(); setIsOpen(false) }}
                                        className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm font-medium text-destructive transition-colors hover:bg-accent"
                                    >
                                        <LogOut className="h-4 w-4" /> Log out
                                    </button>
                                </>
                            ) : (
                                <Button asChild className="w-full gap-2">
                                    <Link href="/login" onClick={() => setIsOpen(false)}>
                                        <LogIn className="h-4 w-4" /> Log in
                                    </Link>
                                </Button>
                            )}
                        </div>
                    </SheetContent>
                </Sheet>
            </div>
        </header>
        </>
    )
}