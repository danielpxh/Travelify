"use client"

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { createClientComponentClient } from '@supabase/auth-helpers-nextjs'
import { User } from '@supabase/supabase-js'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Loader2 } from "lucide-react"
import { useToast } from "@/hooks/use-toast"

interface UserDetails {
    id: string;
    full_name: string;
    date_of_birth: string;
    phone_number: string;
    address: string;
}

export default function SettingsPage() {
    const [user, setUser] = useState<User | null>(null)
    const [userDetails, setUserDetails] = useState<UserDetails>({
        id: '',
        full_name: '',
        date_of_birth: '',
        phone_number: '',
        address: ''
    })
    const [loading, setLoading] = useState(true)
    const [updating, setUpdating] = useState(false)
    const router = useRouter()
    const supabase = createClientComponentClient()
    const { toast } = useToast()

    useEffect(() => {
        const getUser = async () => {
            const { data: { user } } = await supabase.auth.getUser()
            setUser(user)

            if (user) {
                const { data, error } = await supabase
                    .from('users_details')
                    .select('*')
                    .eq('id', user.id)
                    .single()

                if (data) {
                    setUserDetails(data)
                } else {
                    // If no details exist, set the id
                    setUserDetails(prev => ({ ...prev, id: user.id }))
                }
            }

            setLoading(false)
        }
        getUser()
    }, [supabase])

    const updateProfile = async (event: React.FormEvent) => {
        event.preventDefault()
        setUpdating(true)

        if (!user) return

        const { error } = await supabase
            .from('users_details')
            .upsert({
                ...userDetails
            })

        if (error) {
            console.error('Error updating profile:', error)
            toast({
                title: "Error",
                description: "Failed to update profile. Please try again.",
                variant: "destructive",
            })
        } else {
            toast({
                title: "Success",
                description: "Your profile has been updated.",
            })
        }
        setUpdating(false)
    }

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target
        setUserDetails(prev => ({ ...prev, [name]: value }))
    }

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
        <div className="container mx-auto mb-12 px-4 py-6 md:py-8">
            <h1 className="text-3xl font-bold mb-6">Settings</h1>
            <Card>
                <CardHeader>
                    <CardTitle>Update User Details</CardTitle>
                    <CardDescription>Keep your user profile information up to date!</CardDescription>
                </CardHeader>
                <CardContent>
                    <form onSubmit={updateProfile} className="space-y-4">
                        <div>
                            <Label htmlFor="email">Email</Label>
                            <Input id="email" type="email" value={user.email || ''} disabled />
                        </div>
                        <div>
                            <Label htmlFor="full_name">Full Name</Label>
                            <Input
                                id="full_name"
                                name="full_name"
                                type="text"
                                value={userDetails.full_name}
                                onChange={handleInputChange}
                            />
                        </div>
                        <div>
                            <Label htmlFor="date_of_birth">Date of Birth</Label>
                            <Input
                                id="date_of_birth"
                                name="date_of_birth"
                                type="date"
                                value={userDetails.date_of_birth}
                                onChange={handleInputChange}
                            />
                        </div>
                        <div>
                            <Label htmlFor="phone_number">Phone Number</Label>
                            <Input
                                id="phone_number"
                                name="phone_number"
                                type="tel"
                                value={userDetails.phone_number}
                                onChange={handleInputChange}
                            />
                        </div>
                        <div>
                            <Label htmlFor="address">Address</Label>
                            <Input
                                id="address"
                                name="address"
                                type="text"
                                value={userDetails.address}
                                onChange={handleInputChange}
                            />
                        </div>
                        <Button type="submit" disabled={updating}>
                            {updating ? (
                                <>
                                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                    Updating...
                                </>
                            ) : (
                                'Update Profile'
                            )}
                        </Button>
                    </form>
                </CardContent>
            </Card>
        </div>
    )
}