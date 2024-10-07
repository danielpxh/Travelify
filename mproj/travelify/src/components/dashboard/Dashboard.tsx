"use client"

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { createClientComponentClient } from '@supabase/auth-helpers-nextjs'
import { User } from '@supabase/supabase-js'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Loader2 } from "lucide-react"

interface UserDetails {
    full_name: string | null;
    date_of_birth: string | null;
    phone_number: string | null;
    address: string | null;
}

export default function DashboardPage() {
    const [user, setUser] = useState<User | null>(null)
    const [userDetails, setUserDetails] = useState<UserDetails | null>(null)
    const [loading, setLoading] = useState(true)
    const router = useRouter()
    const supabase = createClientComponentClient()

    useEffect(() => {
        const getUser = async () => {
            const { data: { user } } = await supabase.auth.getUser()
            setUser(user)

            if (user) {
                const { data, error } = await supabase
                    .from('users_details')
                    .select('*')
                    .eq('user_id', user.id)
                    .single()

                if (data) {
                    setUserDetails(data)
                }
            }

            setLoading(false)
        }
        getUser()
    }, [supabase])

    if (loading) {
        return (
            <div className="flex items-center justify-center h-screen">
                <Loader2 className="h-8 w-8 animate-spin" />
            </div>
        )
    }

    if (!user) {
        router.push('/login')
        return null
    }

    return (
        <div className="container mx-auto px-4 py-8 mb-24 md:py-24">
            <h1 className="text-3xl font-bold mb-6">Dashboard</h1>
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                <Card>
                    <CardHeader>
                        <CardTitle>Welcome back, {userDetails?.full_name || user.email}</CardTitle>
                        <CardDescription>Here&apos;s a summary of your profile</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <p>Email: {user.email}</p>
                        <p>Phone: {userDetails?.phone_number || 'Not set'}</p>
                        <p>Address: {userDetails?.address || 'Not set'}</p>
                        <Button className="mt-4" onClick={() => router.push('/settings')}>Update Profile</Button>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader>
                        <CardTitle>Your Trips</CardTitle>
                        <CardDescription>Upcoming and past trips</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <p>No trips planned yet.</p>
                        <Button className="mt-4" onClick={() => router.push('/plan')}>Plan a Trip</Button>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader>
                        <CardTitle>Travel Tips</CardTitle>
                        <CardDescription>Personalized recommendations</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <p>Check out our AI-powered travel tips for your next adventure!</p>
                        <Button className="mt-4" onClick={() => router.push('/tips')}>View Tips</Button>
                    </CardContent>
                </Card>
            </div>
        </div>
    )
}