
"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";


import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/providers/AuthProvider";

export default function RegisterPage() {
    const { register } = useAuth();

    const [username, setUsername] = useState("");
    const [displayName, setDisplayName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] =
        useState("");

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const handleSubmit = async (
        event: FormEvent<HTMLFormElement>,
    ) => {
        event.preventDefault();

        setError("");

        if (password !== confirmPassword) {
            setError("Passwords do not match");
            return;
        }

        if (password.length < 8) {
            setError(
                "Password must be at least 8 characters",
            );
            return;
        }

        try {
            setLoading(true);

            await register({
                username: username.trim(),
                displayName:
                    displayName.trim() || undefined,
                email: email.trim().toLowerCase(),
                password,
            });

            // Registration does not create a session.
            // Redirect to login after successful registration.
            window.location.href = "/login";
        } catch (error) {
            const err = error as Error;
            setError(
                err.message ||
                "Registration failed",
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <main className="flex min-h-screen items-center justify-center bg-background px-4">
            <div className="w-full max-w-md space-y-6">
                {/* Header */}
                <div className="space-y-2 text-center">
                    <h1 className="text-3xl font-bold">
                        Create an account
                    </h1>

                    <p className="text-muted-foreground">
                        Sign up to get started with OT Chat
                    </p>
                </div>

                {/* Form */}
                <form
                    onSubmit={handleSubmit}
                    className="space-y-5 rounded-xl border p-6 shadow-sm"
                >
                    {error && (
                        <div className="rounded-md border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive">
                            {error}
                        </div>
                    )}

                    {/* Username */}
                    <div className="space-y-2">
                        <Label htmlFor="username">
                            Username
                        </Label>

                        <Input
                            id="username"
                            type="text"
                            placeholder="johndoe"
                            value={username}
                            onChange={(event) =>
                                setUsername(
                                    event.target.value,
                                )
                            }
                            autoComplete="username"
                            required
                        />
                    </div>

                    {/* Display Name */}
                    <div className="space-y-2">
                        <Label htmlFor="displayName">
                            Display name
                            <span className="ml-1 text-muted-foreground">
                                (optional)
                            </span>
                        </Label>

                        <Input
                            id="displayName"
                            type="text"
                            placeholder="John Doe"
                            value={displayName}
                            onChange={(event) =>
                                setDisplayName(
                                    event.target.value,
                                )
                            }
                            autoComplete="name"
                        />
                    </div>

                    {/* Email */}
                    <div className="space-y-2">
                        <Label htmlFor="email">
                            Email
                        </Label>

                        <Input
                            id="email"
                            type="email"
                            placeholder="you@example.com"
                            value={email}
                            onChange={(event) =>
                                setEmail(
                                    event.target.value,
                                )
                            }
                            autoComplete="email"
                            required
                        />
                    </div>

                    {/* Password */}
                    <div className="space-y-2">
                        <Label htmlFor="password">
                            Password
                        </Label>

                        <Input
                            id="password"
                            type="password"
                            placeholder="••••••••"
                            value={password}
                            onChange={(event) =>
                                setPassword(
                                    event.target.value,
                                )
                            }
                            autoComplete="new-password"
                            required
                        />

                        <p className="text-xs text-muted-foreground">
                            Must be at least 8 characters
                        </p>
                    </div>

                    {/* Confirm Password */}
                    <div className="space-y-2">
                        <Label htmlFor="confirmPassword">
                            Confirm password
                        </Label>

                        <Input
                            id="confirmPassword"
                            type="password"
                            placeholder="••••••••"
                            value={confirmPassword}
                            onChange={(event) =>
                                setConfirmPassword(
                                    event.target.value,
                                )
                            }
                            autoComplete="new-password"
                            required
                        />
                    </div>

                    {/* Submit */}
                    <Button
                        type="submit"
                        className="w-full"
                        disabled={loading}
                    >
                        {loading
                            ? "Creating account..."
                            : "Create account"}
                    </Button>

                    {/* Login */}
                    <p className="text-center text-sm text-muted-foreground">
                        Already have an account?{" "}
                        <Link
                            href="/login"
                            className="font-medium text-foreground underline underline-offset-4"
                        >
                            Sign in
                        </Link>
                    </p>
                </form>
            </div>
        </main>
    );
}
