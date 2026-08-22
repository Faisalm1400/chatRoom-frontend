"use client";

import {
    createContext,
    useContext,
    useEffect,
    useState,
    type ReactNode,
} from "react";

import api from "@/lib/api";
import { authStorage } from "@/lib/auth-storage";

import type {
    User,
    LoginInput,
    RegisterInput,
    AuthResponse,
} from "@/types/auth";
import { ApiResponse } from "@/types/api";

interface AuthContextValue {
    user: User | null;
    loading: boolean;
    login: (
        input: LoginInput,
    ) => Promise<void>;
    register: (
        input: RegisterInput,
    ) => Promise<void>;
    logout: () => Promise<void>;
}

const AuthContext =
    createContext<AuthContextValue | undefined>(
        undefined,
    );

export function AuthProvider({
    children,
}: {
    children: ReactNode;
}) {
    const [user, setUser] =
        useState<User | null>(null);

    const [loading, setLoading] =
        useState(true);

    /**
     * Restore authenticated user
     */
    useEffect(() => {
        const restoreSession =
            async () => {
                const accessToken =
                    authStorage.getAccessToken();

                if (!accessToken) {
                    setLoading(false);
                    return;
                }

                try {
                    const response =
                        await api.get("/auth/me");

                    setUser(response.data.data);
                } catch {
                    authStorage.clear();
                    setUser(null);
                } finally {
                    setLoading(false);
                }
            };

        restoreSession();
    }, []);

    /**
     * Login
     */
    const login = async (input: LoginInput) => {
        const response = await api.post<
            ApiResponse<AuthResponse>
        >("/auth/login", input);

        const auth = response.data.data;

        console.log("User:", auth.user);
        console.log("Access token:", auth.accessToken);
        console.log("Refresh token:", auth.refreshToken);

        authStorage.setTokens(
            auth.accessToken,
            auth.refreshToken,
        );

        setUser(auth.user);
    };

    /**
     * Register
     */
    const register = async (
        input: RegisterInput,
    ) => {
        await api.post(
            "/auth/register",
            input,
        );
    };

    /**
     * Logout current session
     */
    const logout = async () => {
        const refreshToken =
            authStorage.getRefreshToken();

        try {
            await api.post(
                "/auth/logout",
                {
                    refreshToken,
                },
            );
        } finally {
            authStorage.clear();
            setUser(null);
        }
    };

    return (
        <AuthContext.Provider
            value={{
                user,
                loading,
                login,
                register,
                logout,
            }}
        >
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const context =
        useContext(AuthContext);

    if (!context) {
        throw new Error(
            "useAuth must be used inside AuthProvider",
        );
    }

    return context;
}