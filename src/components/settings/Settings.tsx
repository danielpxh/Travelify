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
    first_name: string;
    last_name: string;
    full_name: string;
    date_of_birth: string;
    phone_number: string;
    address: string;
}

export default function SettingsPage() {
    const [user, setUser] = useState<User | null>(null)
    const [userDetails, setUserDetails] = useState<UserDetails>({
        id: '',
        first_name: '',
        last_name: '',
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
                // Reads from the `users` table (matches supabase/schema.sql).
                const { data } = await supabase
                    .from('users')
                    .select('*')
                    .eq('id', user.id)
                    .single()

                if (data) {
                    setUserDetails({
                        id: data.id ?? user.id,
                        first_name: data.first_name ?? '',
                        last_name: data.last_name ?? '',
                        full_name: data.full_name ?? '',
                        date_of_birth: data.date_of_birth ?? '',
                        phone_number: data.phone_number ?? '',
                        address: data.address ?? '',
                    })
                } else {
                    setUserDetails(prev => ({ ...prev, id: user.id }))
                }
            }

            setLoading(false)
        }
        getUser()
    }, [supabase])

    const updateProfile = async (event: React.FormEvent) => {
        event.preventDefault()

        if (!user) return

        // First and last name are required.
        if (!userDetails.first_name.trim() || !userDetails.last_name.trim()) {
            toast({
                title: "Name required",
                description: "Please enter both your first and last name.",
                variant: "destructive",
            })
            return
        }

        setUpdating(true)

        // If the user didn't set a custom full name, derive it from first + last.
        const resolvedFullName =
            userDetails.full_name.trim() ||
            `${userDetails.first_name.trim()} ${userDetails.last_name.trim()}`.trim()

        // The `users` table requires email NOT NULL, so include it on upsert.
        const { error } = await supabase
            .from('users')
            .upsert({
                id: user.id,
                email: user.email,
                first_name: userDetails.first_name.trim(),
                last_name: userDetails.last_name.trim(),
                full_name: resolvedFullName,
                date_of_birth: userDetails.date_of_birth || null,
                phone_number: userDetails.phone_number || null,
                address: userDetails.address || null,
            })

        if (error) {
            console.error('Error updating profile:', error)
            toast({
                title: "Error",
                description: "Failed to update profile. Please try again.",
                variant: "destructive",
            })
        } else {
            setUserDetails(prev => ({ ...prev, full_name: resolvedFullName }))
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
                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                            <div>
                                <Label htmlFor="first_name">
                                    First Name <span className="text-destructive">*</span>
                                </Label>
                                <Input
                                    id="first_name"
                                    name="first_name"
                                    type="text"
                                    placeholder="Daniel"
                                    value={userDetails.first_name}
                                    onChange={handleInputChange}
                                    required
                                />
                            </div>
                            <div>
                                <Label htmlFor="last_name">
                                    Last Name <span className="text-destructive">*</span>
                                </Label>
                                <Input
                                    id="last_name"
                                    name="last_name"
                                    type="text"
                                    placeholder="Poh"
                                    value={userDetails.last_name}
                                    onChange={handleInputChange}
                                    required
                                />
                            </div>
                        </div>
                        <div>
                            <Label htmlFor="full_name">Display Name (optional)</Label>
                            <Input
                                id="full_name"
                                name="full_name"
                                type="text"
                                placeholder="Leave blank to use your first + last name"
                                value={userDetails.full_name}
                                onChange={handleInputChange}
                            />
                            <p className="mt-1 text-xs text-muted-foreground">
                                How you&apos;ll be greeted. We greet you by your first name by default.
                            </p>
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
