"use client"

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabaseClient'
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { PasswordInput } from "@/components/ui/password-input"
import { Label } from "@/components/ui/label"
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@/components/ui/card"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { motion } from 'framer-motion'
import { Loader2 } from "lucide-react"
import React from 'react'
import { isRateLimitError, RATE_LIMIT_MESSAGE } from '@/lib/utils'
import { toast } from '@/hooks/use-toast'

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
            // First, attempt to sign up the user with Supabase Auth
            const { data: authData, error: authError } = await supabase.auth.signUp({
                email,
                password,
                options: {
                    emailRedirectTo: `${window.location.origin}/auth/callback`,
                },
            });

            if (authError) {
                throw authError;
            }

            if (!authData.user) {
                throw new Error("Failed to create user account");
            }

            // The matching public.users row is created server-side by the
            // on_auth_user_created trigger (see supabase/schema.sql), so there
            // is no client-side insert here. Inserting from the browser fails
            // RLS because no session exists yet right after signUp.

            // Tell the user to confirm their email. With email confirmation on,
            // Supabase returns a user but no active session until they verify.
            toast({
                title: "Account created — check your email ✉️",
                description:
                    "We've sent a confirmation link to " +
                    email +
                    ". Verify your email to activate your account, then log in.",
            });

            // Give the toast a moment to show before navigating to login.
            setTimeout(() => router.push('/login'), 1200);

        } catch (error: any) {
            console.error('Signup error:', error);
            if (isRateLimitError(error)) {
                setError(RATE_LIMIT_MESSAGE);
            } else {
                setError(error.message || 'An unexpected error occurred during sign up');
            }
        } finally {
            setIsLoading(false);
        }
    };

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
                                <PasswordInput
                                    id="password"
                                    placeholder="Enter your password"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    required
                                    minLength={6}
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