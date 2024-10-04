"use client"

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabaseClient'
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@/components/ui/card"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { motion } from 'framer-motion'
import { Loader2 } from "lucide-react"
import React from 'react'
import CryptoJS from 'crypto-js'

export default function SignUpPage() {
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [error, setError] = useState<string | null>(null)
    const [isLoading, setIsLoading] = useState(false)
    const router = useRouter()

    const handleSignUp = async (e: React.FormEvent) => {
        e.preventDefault();
        setError(null);
        setIsLoading(true);

        try {
            // Check if the user already exists in the 'users' table by email
            const { data: existingUser, error: fetchError } = await supabase
                .from('users')
                .select('id')
                .eq('email', email)
                .single();

            if (fetchError && fetchError.code !== 'PGRST116') { // Ignore not found errors
                throw fetchError;
            }

            if (existingUser) {
                throw new Error("User already exists. Please log in.");
            }

            // Sign up the user
            const { data, error } = await supabase.auth.signUp({
                email,
                password,
                options: {
                    emailRedirectTo: `${window.location.origin}/auth/callback`,
                },
            });

            if (error) throw error;

            // Check if user was created
            if (data.user) {
                // Hash the password using SHA-256
                const hashedPassword = CryptoJS.SHA256(password).toString(CryptoJS.enc.Hex);

                // Try to insert user data into the 'users' table
                const { error: insertError } = await supabase
                    .from('users')
                    .insert([{ id: data.user.id, email, password: hashedPassword }]);

                if (insertError) {
                    // If insertion fails due to duplicate key, update the existing record
                    if (insertError.code === '23505') {
                        const { error: updateError } = await supabase
                            .from('users')
                            .update({ email, password: hashedPassword })
                            .eq('id', data.user.id);

                        if (updateError) throw updateError;
                    } else {
                        throw insertError;
                    }
                }

                alert('Check your email for the confirmation link!');
                router.push('/login');
            } else {
                throw new Error("User creation failed.");
            }
        } catch (error) {
            if (error instanceof Error) {
                setError(error.message);
            } else {
                setError('An unexpected error occurred');
            }
            console.error('Detailed error:', error);
        } finally {
            setIsLoading(false);
        }
    }

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.5 }}
        >
            <Card className="w-[350px] mx-auto mt-28 mb-28">
                <CardHeader>
                    <CardTitle>Sign Up</CardTitle>
                    <CardDescription>Create a new account to get started.</CardDescription>
                </CardHeader>
                <CardContent>
                    <form onSubmit={handleSignUp}>
                        <div className="grid w-full items-center gap-4">
                            <div className="flex flex-col space-y-1.5">
                                <Label htmlFor="email">Email</Label>
                                <Input
                                    id="email"
                                    type="email"
                                    placeholder="Enter your email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    required
                                />
                            </div>
                            <div className="flex flex-col space-y-1.5">
                                <Label htmlFor="password">Password</Label>
                                <Input
                                    id="password"
                                    type="password"
                                    placeholder="Enter your password"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    required
                                />
                            </div>
                        </div>
                        {error && (
                            <Alert variant="destructive" className="mt-4">
                                <AlertDescription>{error}</AlertDescription>
                            </Alert>
                        )}
                        <Button type="submit" className="w-full mt-4" disabled={isLoading}>
                            {isLoading ? (
                                <>
                                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                    Signing Up...
                                </>
                            ) : (
                                'Sign Up'
                            )}
                        </Button>
                    </form>
                </CardContent>
                <CardFooter>
                    <p className="text-sm text-muted-foreground">
                        Already have an account?{' '}
                        <Button variant="link" className="p-0" onClick={() => router.push('/login')}>
                            Log in
                        </Button>
                    </p>
                </CardFooter>
            </Card>
        </motion.div>
    )
}