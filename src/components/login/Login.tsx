"use client";

import { supabase } from "@/lib/supabaseClient";
import { useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PasswordInput } from "@/components/ui/password-input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
} from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { useToast } from "@/components/ui/toaster";
import { TravelifyLoader } from "@/components/brand/TravelifyLoader";
import { isRateLimitError, RATE_LIMIT_MESSAGE } from "@/lib/utils";

// localStorage keys for the "remember me" preference.
const REMEMBER_FLAG_KEY = "travelify.rememberMe";
const REMEMBER_EMAIL_KEY = "travelify.rememberedEmail";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [mode, setMode] = useState<"login" | "resetEmail" | "resetPassword">(
    "login"
  );
  const router = useRouter();
  const searchParams = useSearchParams();
  const { toast } = useToast();

  // When the user arrives from the password-reset email link, Supabase has
  // established a recovery session via /auth/callback and redirected back
  // here with ?reset=true. Switch straight into the "set new password" step.
  useEffect(() => {
    if (searchParams.get("reset") === "true") {
      setMode("resetPassword");
    }
  }, [searchParams]);

  // Restore the "remember me" choice and pre-fill the saved email on return.
  useEffect(() => {
    try {
      const remembered = localStorage.getItem(REMEMBER_FLAG_KEY) === "true";
      if (remembered) {
        setRememberMe(true);
        const savedEmail = localStorage.getItem(REMEMBER_EMAIL_KEY);
        if (savedEmail) setEmail(savedEmail);
      }
    } catch {
      // localStorage may be unavailable (private mode); ignore.
    }
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) throw error;

      // Persist the "remember me" choice so the email is pre-filled next time.
      try {
        if (rememberMe) {
          localStorage.setItem(REMEMBER_FLAG_KEY, "true");
          localStorage.setItem(REMEMBER_EMAIL_KEY, email);
        } else {
          localStorage.removeItem(REMEMBER_FLAG_KEY);
          localStorage.removeItem(REMEMBER_EMAIL_KEY);
        }
      } catch {
        // ignore storage errors
      }

      toast({
        title: "Login Successful",
        description: "You have successfully logged in.",
        variant: "default",
      });

      // Full-screen loader stays up until the Home page is shown.
      router.push("/");
    } catch (error) {
      setError((error as Error).message);
      toast({
        title: "Login Failed",
        description: (error as Error).message,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

    const handleEmailCheck = async (e: React.FormEvent) => {
        e.preventDefault();
        setError(null);
        setLoading(true);

        try {
            // Send a secure password-reset email. The link routes through
            // /auth/callback (which exchanges the code for a recovery session)
            // and then returns here with ?reset=true to collect the new password.
            const { error: resetError } = await supabase.auth.resetPasswordForEmail(
                email,
                {
                    redirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(
                        "/login?reset=true"
                    )}`,
                }
            );

            if (resetError) throw resetError;

            // Always show the same confirmation regardless of whether the email
            // exists, to avoid leaking which addresses have accounts.
            toast({
                title: "Check your email",
                description:
                    "If an account exists for this address, a password reset link has been sent.",
                variant: "default",
            });
            setMode("login");
        } catch (error) {
            const message = isRateLimitError(error)
                ? RATE_LIMIT_MESSAGE
                : (error as Error).message;
            setError(message);
            toast({
                title: "Password Reset Failed",
                description: message,
                variant: "destructive",
            });
        } finally {
            setLoading(false);
        }
    };

    const handleResetPassword = async (e: React.FormEvent) => {
        e.preventDefault();
        setError(null);
        setLoading(true);

        if (newPassword !== confirmPassword) {
            setError("Passwords do not match");
            setLoading(false);
            return;
        }

        try {
            // The recovery session created by the email link authorizes the
            // user to update their own password. No admin key involved.
            const { error: updateError } = await supabase.auth.updateUser({
                password: newPassword,
            });

            if (updateError) throw updateError;

            // Sign out so the temporary recovery session can't linger, then
            // make the user log in fresh with the new password.
            await supabase.auth.signOut();

            toast({
                title: "Password Reset Successful",
                description: "Your password has been successfully reset. Please log in with your new password.",
                variant: "default",
            });
            setMode("login");
            setPassword("");
            setNewPassword("");
            setConfirmPassword("");
            router.replace("/login");
        } catch (error) {
            const message = isRateLimitError(error)
                ? RATE_LIMIT_MESSAGE
                : (error as Error).message;
            setError(message);
            toast({
                title: "Password Reset Failed",
                description: message,
                variant: "destructive",
            });
        } finally {
            setLoading(false);
        }
    };

  return (
    <>
    {loading && <TravelifyLoader label="Logging you in…" />}
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.5 }}
    >
      <Card className="mx-4 w-auto max-w-[350px] sm:mx-auto mt-28 mb-28">
        <CardHeader>
          <CardTitle>
            {mode === "login"
              ? "Login"
              : mode === "resetEmail"
              ? "Reset Password"
              : "Enter New Password"}
          </CardTitle>
          <CardDescription>
            {mode === "login"
              ? "Welcome back! Please log in to your account."
              : mode === "resetEmail"
              ? "Enter your email to reset your password."
              : "Enter your new password below."}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form
            onSubmit={
              mode === "login"
                ? handleLogin
                : mode === "resetEmail"
                ? handleEmailCheck
                : handleResetPassword
            }
          >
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
                  disabled={mode === "resetPassword"}
                />
              </div>
              {mode === "login" && (
                <>
                  <div className="flex flex-col space-y-1.5">
                    <Label htmlFor="password">Password</Label>
                    <PasswordInput
                      id="password"
                      placeholder="Enter your password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Switch
                        id="rememberMe"
                        checked={rememberMe}
                        onCheckedChange={setRememberMe}
                      />
                      <Label
                        htmlFor="rememberMe"
                        className="cursor-pointer text-sm font-normal text-muted-foreground"
                      >
                        Remember me
                      </Label>
                    </div>
                  </div>
                </>
              )}
              {mode === "resetPassword" && (
                <>
                  <div className="flex flex-col space-y-1.5">
                    <Label htmlFor="newPassword">New Password</Label>
                    <PasswordInput
                      id="newPassword"
                      placeholder="Enter your new password"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      required
                    />
                  </div>
                  <div className="flex flex-col space-y-1.5">
                    <Label htmlFor="confirmPassword">
                      Confirm New Password
                    </Label>
                    <PasswordInput
                      id="confirmPassword"
                      placeholder="Confirm your new password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      required
                    />
                  </div>
                </>
              )}
            </div>
            {error && (
              <Alert variant="destructive" className="mt-4">
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}
            <Button type="submit" className="w-full mt-4" disabled={loading}>
              {loading
                ? "Processing..."
                : mode === "login"
                ? "Log In"
                : mode === "resetEmail"
                ? "Verify Email"
                : "Reset Password"}
            </Button>
          </form>
        </CardContent>
        <CardFooter className="flex flex-col space-y-2">
          {mode === "login" && (
            <>
              <Button
                variant="link"
                className="p-0"
                onClick={() => setMode("resetEmail")}
              >
                Forgot Password?
              </Button>
              <p className="text-sm text-muted-foreground">
                Don&apos;t have an account?{" "}
                <Button
                  variant="link"
                  className="p-0"
                  onClick={() => router.push("/signup")}
                >
                  Sign up
                </Button>
              </p>
            </>
          )}
          {mode !== "login" && (
            <Button
              variant="link"
              className="p-0"
              onClick={() => setMode("login")}
            >
              Back to Login
            </Button>
          )}
        </CardFooter>
      </Card>
    </motion.div>
    </>
  );
}
